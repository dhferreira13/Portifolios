"""Configure and verify the portfolio tab of the portfolio spreadsheet."""

import json
import os

from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

SPREADSHEET_ID = "1owEOEkvfbH0S_uHOToXR-lxG9Z9gEXzEGXCMhwoaWPk"
SHEET_ID = 0
LEGACY_HEADERS = ("Título", "Subtítulo", "Link", "Tipo", "Editoria", "Caso Outros Escreva Aqui")
HEADERS = (*LEGACY_HEADERS[:2], "Veículo", *LEGACY_HEADERS[2:], "Destaques")
OPTIONS = {
    4: ("Nota", "Notícia", "Reportagem", "Entrevista"),
    5: ("Cidades", "Esportes", "Divulgação Científica", "Política", "Outros"),
}
HIGHLIGHT_COLUMN = 7
HIGHLIGHT_LAST_ROW = 500
HIGHLIGHT_OPTIONS = ("Sim", "Não")
HIGHLIGHT_COLORS = ((0xD4EDDA, 0x155724), (0xF8D7DA, 0x721C24))
COLORS = (
    {"red": 0.81, "green": 0.89, "blue": 0.99},
    {"red": 0.81, "green": 0.93, "blue": 0.82},
    {"red": 0.99, "green": 0.91, "blue": 0.72},
    {"red": 0.91, "green": 0.83, "blue": 0.98},
    {"red": 0.98, "green": 0.81, "blue": 0.86},
)
SHEET_FIELDS = "sheets(properties(sheetId,title,index,sheetType,gridProperties),conditionalFormats)"


def validation(options):
    return {
        "condition": {
            "type": "ONE_OF_LIST",
            "values": [{"userEnteredValue": option} for option in options],
        },
        "strict": True,
        "showCustomUi": True,
    }


def dropdown_range(sheet_id, column, rows):
    return {
        "sheetId": sheet_id,
        "startRowIndex": 1,
        "endRowIndex": rows,
        "startColumnIndex": column,
        "endColumnIndex": column + 1,
    }


def color_rules(sheet_id, rows):
    for column, options in OPTIONS.items():
        for option, color in zip(options, COLORS):
            yield {
                "ranges": [dropdown_range(sheet_id, column, rows)],
                "booleanRule": {
                    "condition": {
                        "type": "TEXT_EQ",
                        "values": [{"userEnteredValue": option}],
                    },
                    "format": {"backgroundColorStyle": {"rgbColor": color}},
                },
            }



def rgb(hex_color):
    return {
        channel: ((hex_color >> shift) & 255) / 255
        for channel, shift in zip(("red", "green", "blue"), (16, 8, 0))
    }


def highlight_rules(sheet_id):
    for option, (background, foreground) in zip(HIGHLIGHT_OPTIONS, HIGHLIGHT_COLORS):
        yield {
            "ranges": [dropdown_range(sheet_id, HIGHLIGHT_COLUMN, HIGHLIGHT_LAST_ROW)],
            "booleanRule": {
                "condition": {"type": "TEXT_EQ", "values": [{"userEnteredValue": option}]},
                "format": {
                    "backgroundColorStyle": {"rgbColor": rgb(background)},
                    "textFormat": {"bold": True, "foregroundColorStyle": {"rgbColor": rgb(foreground)}},
                },
            },
        }


def make_requests(sheet, header_cells):
    props = sheet["properties"]
    sheet_id = props["sheetId"]
    grid = props["gridProperties"]
    rows = grid["rowCount"]
    columns = grid["columnCount"]
    headers = [cell.get("userEnteredValue", {}) for cell in header_cells]
    known_header = all(
        not value or (value.get("stringValue", "").strip().casefold() == label.casefold())
        for value, label in zip(headers, HEADERS[:HIGHLIGHT_COLUMN])
    )
    requests = []
    legacy = tuple(value.get("stringValue", "").strip() for value in headers[:6]) == LEGACY_HEADERS
    if legacy:
        requests.append({"insertDimension": {
            "range": {"sheetId": sheet_id, "dimension": "COLUMNS", "startIndex": 2, "endIndex": 3},
            "inheritFromBefore": False,
        }})
        columns += 1
        headers.insert(2, {})
    if not legacy and any(headers[:HIGHLIGHT_COLUMN]) and not known_header:
        requests.append({"insertDimension": {
            "range": {"sheetId": sheet_id, "dimension": "ROWS", "startIndex": 0, "endIndex": 1},
            "inheritFromBefore": False,
        }})
        rows += 1
    elif len(headers) > HIGHLIGHT_COLUMN and headers[HIGHLIGHT_COLUMN] and (
        headers[HIGHLIGHT_COLUMN].get("stringValue", "").strip().casefold() != HEADERS[-1].casefold()
    ):
        requests.append({"insertDimension": {
            "range": {"sheetId": sheet_id, "dimension": "COLUMNS", "startIndex": 7, "endIndex": 8},
            "inheritFromBefore": True,
        }})
        columns += 1
    rows = max(rows, HIGHLIGHT_LAST_ROW)
    requests.extend([
        {"updateSheetProperties": {
            "properties": {
                "sheetId": sheet_id,
                "gridProperties": {
                    "rowCount": rows, "columnCount": max(columns, len(HEADERS)), "frozenRowCount": 1,
                },
            },
            "fields": "gridProperties(rowCount,columnCount,frozenRowCount)",
        }},
        {"updateCells": {
            "start": {"sheetId": sheet_id, "rowIndex": 0, "columnIndex": 0},
            "rows": [{"values": [
                {
                    "userEnteredValue": {"stringValue": label},
                    "userEnteredFormat": {"textFormat": {"bold": True}},
                }
                for label in HEADERS
            ]}],
            "fields": "userEnteredValue,userEnteredFormat.textFormat.bold",
        }},
    ])
    for column, options in OPTIONS.items():
        requests.append({"setDataValidation": {
            "range": dropdown_range(sheet_id, column, rows),
            "rule": validation(options),
        }})
    header_range = {"sheetId": sheet_id, "startRowIndex": 0, "endRowIndex": 1}
    requests.extend([
        {"copyPaste": {
            "source": {**header_range, "startColumnIndex": 6, "endColumnIndex": 7},
            "destination": {**header_range, "startColumnIndex": 7, "endColumnIndex": 8},
            "pasteType": "PASTE_FORMAT",
        }},
        {"setDataValidation": {
            "range": dropdown_range(sheet_id, HIGHLIGHT_COLUMN, HIGHLIGHT_LAST_ROW),
            "rule": validation(HIGHLIGHT_OPTIONS),
        }},
    ])
    rules = list(color_rules(sheet_id, rows))
    highlights = list(highlight_rules(sheet_id))
    previous_ranges = rules
    if legacy:
        previous_ranges = [
            {**rule, "ranges": [dropdown_range(sheet_id, rule["ranges"][0]["startColumnIndex"] - 1, rows)]}
            for rule in rules
        ]
    previous_ranges = [*previous_ranges, *highlights]
    for index, rule in reversed(list(enumerate(sheet.get("conditionalFormats", [])))):
        if any(same_color_rule(rule, expected, ignore_end_row=True) for expected in previous_ranges):
            requests.append({"deleteConditionalFormatRule": {"sheetId": sheet_id, "index": index}})
    for index, rule in enumerate([*rules, *highlights]):
        requests.append({"addConditionalFormatRule": {"rule": rule, "index": index}})
    return requests, rows


def same_color_rule(actual, expected, *, ignore_end_row=False):
    actual_ranges = [{"sheetId": 0, **area} for area in actual.get("ranges", [])]
    expected_ranges = expected["ranges"]
    if len(actual_ranges) == len(expected_ranges):
        for actual_range, expected_range in zip(actual_ranges, expected_ranges):
            if "endRowIndex" not in actual_range:
                actual_range["endRowIndex"] = expected_range["endRowIndex"]
    if ignore_end_row:
        actual_ranges, expected_ranges = (
            [{key: value for key, value in area.items() if key != "endRowIndex"} for area in ranges]
            for ranges in (actual_ranges, expected_ranges)
        )
    actual_rule = actual.get("booleanRule", {})
    expected_rule = expected["booleanRule"]
    actual_format = actual_rule.get("format", {})
    expected_format = expected_rule["format"]
    allowed_keys = {"backgroundColor", "backgroundColorStyle"}
    has_text_style = "textFormat" in expected_format
    if has_text_style:
        allowed_keys.add("textFormat")
        actual_text = actual_format.get("textFormat", {})
        if (
            actual_text.get("bold") is not True
            or actual_text.keys() - {"bold", "foregroundColor", "foregroundColorStyle"}
            or not same_rgb(actual_text, expected_format["textFormat"], "foregroundColor")
        ):
            return False
    return (
        actual_ranges == expected_ranges
        and actual_rule.get("condition") == expected_rule["condition"]
        and actual_format.keys() <= allowed_keys
        and same_rgb(actual_format, expected_format, "backgroundColor")
    )


def same_rgb(actual, expected, field):
    actual_color = actual.get(f"{field}Style", {}).get("rgbColor", actual.get(field, {}))
    expected_color = expected[f"{field}Style"]["rgbColor"]
    return all(abs(actual_color.get(key, 0) - value) <= 1 / 255 for key, value in expected_color.items())


def verify(api, sheet_id, name, rows):
    response = api.get(
        spreadsheetId=SPREADSHEET_ID,
        ranges=[f"{name}!A1:H1"],
        fields="sheets(properties(sheetId,gridProperties(frozenRowCount)),data(rowData(values("
               "userEnteredValue,userEnteredFormat(textFormat(bold))))))",
    ).execute()
    sheet = response["sheets"][0]
    header = sheet["data"][0]["rowData"][0]["values"]
    if (
        sheet["properties"]["sheetId"] != sheet_id
        or sheet["properties"]["gridProperties"].get("frozenRowCount") != 1
        or [cell.get("userEnteredValue", {}).get("stringValue") for cell in header] != list(HEADERS)
        or not all(cell.get("userEnteredFormat", {}).get("textFormat", {}).get("bold") for cell in header)
    ):
        raise RuntimeError("Cabeçalho ou congelamento divergente.")
    validations = api.get(
        spreadsheetId=SPREADSHEET_ID,
        ranges=[f"{name}!E2:F{rows}", f"{name}!H2:H{HIGHLIGHT_LAST_ROW}"],
        fields="sheets(data(rowData(values(dataValidation))))",
    ).execute()
    data_rows = validations["sheets"][0]["data"][0].get("rowData", [])
    expected = [validation(options) for options in OPTIONS.values()]
    if len(data_rows) != rows - 1 or any(
        [cell.get("dataValidation") for cell in row.get("values", [])] != expected
        for row in data_rows
    ):
        raise RuntimeError("Validação divergente em E/F.")
    highlight_rows = validations["sheets"][0]["data"][1].get("rowData", [])
    expected_highlight = validation(HIGHLIGHT_OPTIONS)
    if len(highlight_rows) != HIGHLIGHT_LAST_ROW - 1 or any(
        [cell.get("dataValidation") for cell in row.get("values", [])] != [expected_highlight]
        for row in highlight_rows
    ):
        raise RuntimeError("Validação divergente em H2:H500.")
    expected_rules = [*color_rules(sheet_id, rows), *highlight_rules(sheet_id)]
    properties = api.get(spreadsheetId=SPREADSHEET_ID, fields=SHEET_FIELDS).execute()
    full_sheet = next(item for item in properties["sheets"] if item["properties"]["sheetId"] == sheet_id)
    actual_rules = full_sheet.get("conditionalFormats", [])[:len(expected_rules)]
    if len(actual_rules) != len(expected_rules) or not all(
        same_color_rule(actual, expected)
        for actual, expected in zip(actual_rules, expected_rules)
    ):
        raise RuntimeError("Formatação condicional divergente em E/F/H.")


def load_credentials():
    raw_credentials = os.environ.get("GOOGLE_CREDENTIALS")
    if not raw_credentials:
        raise SystemExit("Secret GOOGLE_CREDENTIALS indisponível.")
    try:
        info = json.loads(raw_credentials)
        if not isinstance(info, dict) or info.get("type") != "service_account":
            raise ValueError("Tipo de credencial inválido")
        return service_account.Credentials.from_service_account_info(
            info,
            scopes=[
                "https://www.googleapis.com/auth/spreadsheets",
                "https://www.googleapis.com/auth/drive",
            ],
        )
    except (ValueError, TypeError, KeyError):
        raise SystemExit("GOOGLE_CREDENTIALS deve conter um JSON válido de conta de serviço.") from None


def main():
    credentials = load_credentials()
    api = build("sheets", "v4", credentials=credentials, cache_discovery=False).spreadsheets()
    sheets = api.get(spreadsheetId=SPREADSHEET_ID, fields=SHEET_FIELDS).execute()["sheets"]
    sheet = next(
        sheet for sheet in sheets
        if sheet["properties"]["sheetType"] == "GRID" and sheet["properties"]["sheetId"] == SHEET_ID
    )
    props = sheet["properties"]
    title = props["title"]
    name = "'" + title.replace("'", "''") + "'"
    last_column = chr(64 + min(len(HEADERS), props["gridProperties"]["columnCount"]))
    result = api.get(
        spreadsheetId=SPREADSHEET_ID,
        ranges=[f"{name}!A1:{last_column}1"],
        fields="sheets(data(rowData(values(userEnteredValue))))",
    ).execute()
    data = result["sheets"][0].get("data", [{}])[0]
    header_cells = data.get("rowData", [{}])[0].get("values", [])
    requests, rows = make_requests(sheet, header_cells)
    try:
        api.batchUpdate(spreadsheetId=SPREADSHEET_ID, body={"requests": requests}).execute()
    except HttpError as error:
        print(f"::error::Falha no batchUpdate do Google Sheets (HTTP {error.resp.status}).")
        raise
    try:
        verify(api, props["sheetId"], name, rows)
    except (HttpError, KeyError, IndexError, RuntimeError) as error:
        detail = str(error) if isinstance(error, RuntimeError) else type(error).__name__
        print(f"::error::Falha na verificação após a atualização: {detail}")
        raise
    print(f"OK | A1:H1 + dropdowns E/F/H aplicados | Aba: {title}")


if __name__ == "__main__":
    main()
