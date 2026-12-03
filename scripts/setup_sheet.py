"""Configure and verify the first grid tab of the portfolio spreadsheet."""

import json
import os

from google.oauth2 import service_account
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError

SPREADSHEET_ID = "1owEOEkvfbH0S_uHOToXR-lxG9Z9gEXzEGXCMhwoaWPk"
HEADERS = ("Título", "Subtítulo", "Link", "Tipo", "Editoria", "Caso Outros Escreva Aqui")
OPTIONS = {
    3: ("Nota", "Notícia", "Reportagem", "Entrevista"),
    4: ("Cidades", "Esportes", "Divulgação Científica", "Política", "Outros"),
}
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


def make_requests(sheet, header_cells):
    props = sheet["properties"]
    sheet_id = props["sheetId"]
    grid = props["gridProperties"]
    rows = grid["rowCount"]
    columns = grid["columnCount"]
    headers = [cell.get("userEnteredValue", {}) for cell in header_cells]
    known_header = all(
        not value or (value.get("stringValue", "").strip().casefold() == label.casefold())
        for value, label in zip(headers, HEADERS)
    )
    requests = []
    if any(headers) and not known_header:
        requests.append({"insertDimension": {
            "range": {"sheetId": sheet_id, "dimension": "ROWS", "startIndex": 0, "endIndex": 1},
            "inheritFromBefore": False,
        }})
        rows += 1
    rows = max(rows, 2)
    requests.extend([
        {"updateSheetProperties": {
            "properties": {
                "sheetId": sheet_id,
                "gridProperties": {
                    "rowCount": rows, "columnCount": max(columns, 6), "frozenRowCount": 1,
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
    rules = list(color_rules(sheet_id, rows))
    for index, rule in reversed(list(enumerate(sheet.get("conditionalFormats", [])))):
        if any(same_color_rule(rule, expected, ignore_end_row=True) for expected in rules):
            requests.append({"deleteConditionalFormatRule": {"sheetId": sheet_id, "index": index}})
    for index, rule in enumerate(rules):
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
    actual_color = actual_format.get("backgroundColorStyle", {}).get(
        "rgbColor", actual_format.get("backgroundColor", {}),
    )
    expected_color = expected_rule["format"]["backgroundColorStyle"]["rgbColor"]
    return (
        actual_ranges == expected_ranges
        and actual_rule.get("condition") == expected_rule["condition"]
        and actual_format.keys() <= {"backgroundColor", "backgroundColorStyle"}
        and all(abs(actual_color.get(key, 0) - value) <= 1e-5 for key, value in expected_color.items())
    )


def verify(api, sheet_id, name, rows):
    response = api.get(
        spreadsheetId=SPREADSHEET_ID,
        ranges=[f"{name}!A1:F1"],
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
        ranges=[f"{name}!D2:E{rows}"],
        fields="sheets(data(rowData(values(dataValidation))))",
    ).execute()
    data_rows = validations["sheets"][0]["data"][0].get("rowData", [])
    expected = [validation(options) for options in OPTIONS.values()]
    if len(data_rows) != rows - 1 or any(
        [cell.get("dataValidation") for cell in row.get("values", [])] != expected
        for row in data_rows
    ):
        raise RuntimeError("Validação divergente em D/E.")
    expected_rules = list(color_rules(sheet_id, rows))
    properties = api.get(spreadsheetId=SPREADSHEET_ID, fields=SHEET_FIELDS).execute()
    full_sheet = next(item for item in properties["sheets"] if item["properties"]["sheetId"] == sheet_id)
    actual_rules = full_sheet.get("conditionalFormats", [])[:len(expected_rules)]
    if len(actual_rules) != len(expected_rules) or not all(
        same_color_rule(actual, expected)
        for actual, expected in zip(actual_rules, expected_rules)
    ):
        for actual, expected in zip(actual_rules, expected_rules):
            if not same_color_rule(actual, expected):
                rule = actual.get("booleanRule", {})
                condition = rule.get("condition", {})
                detail = (
                    f"intervalos={actual.get('ranges')}, "
                    f"tipo={condition.get('type')}, "
                    f"opção confere={condition.get('values') == expected['booleanRule']['condition']['values']}, "
                    f"campos de formato={sorted(rule.get('format', {}))}"
                )
                raise RuntimeError(f"Formatação condicional divergente em D/E: {detail}.")
        raise RuntimeError(f"Quantidade de regras divergente em D/E: {len(actual_rules)}.")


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
    sheet = min(
        (sheet for sheet in sheets if sheet["properties"]["sheetType"] == "GRID"),
        key=lambda sheet: sheet["properties"].get("index", 0),
    )
    props = sheet["properties"]
    title = props["title"]
    name = "'" + title.replace("'", "''") + "'"
    last_column = chr(64 + min(6, props["gridProperties"]["columnCount"]))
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
    print(f"OK | A1:F1 + dropdowns D/E aplicados | Aba: {title}")


if __name__ == "__main__":
    main()
