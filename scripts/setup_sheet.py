"""Configure and verify the first grid tab of the portfolio spreadsheet."""

import json
import os

from google.oauth2.credentials import Credentials
from googleapiclient.discovery import build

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
MARKER = 'N("setup_sheet.py")'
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
        cell = f"{chr(65 + column)}2"
        for option, color in zip(options, COLORS):
            yield {
                "ranges": [dropdown_range(sheet_id, column, rows)],
                "booleanRule": {
                    "condition": {
                        "type": "CUSTOM_FORMULA",
                        "values": [{
                            "userEnteredValue": f'=AND(EXACT({cell},"{option}"),{MARKER}=0)',
                        }],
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
    for index, rule in reversed(list(enumerate(sheet.get("conditionalFormats", [])))):
        values = rule.get("booleanRule", {}).get("condition", {}).get("values", [])
        if any(MARKER in value.get("userEnteredValue", "") for value in values):
            requests.append({"deleteConditionalFormatRule": {"sheetId": sheet_id, "index": index}})
    for index, rule in enumerate(color_rules(sheet_id, rows)):
        requests.append({"addConditionalFormatRule": {"rule": rule, "index": index}})
    return requests, rows


def verify(api, sheet_id, name, rows):
    response = api.get(
        spreadsheetId=SPREADSHEET_ID,
        ranges=[f"{name}!A1:F1"],
        fields=f"{SHEET_FIELDS[:-1]},data(rowData(values("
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
    for actual, expected_rule in zip(sheet.get("conditionalFormats", []), color_rules(sheet_id, rows), strict=False):
        actual_rule = actual.get("booleanRule", {})
        expected_boolean = expected_rule["booleanRule"]
        actual_color = actual_rule.get("format", {}).get("backgroundColorStyle", {}).get("rgbColor", {})
        expected_color = expected_boolean["format"]["backgroundColorStyle"]["rgbColor"]
        if (
            actual["ranges"] != expected_rule["ranges"]
            or actual_rule.get("condition") != expected_boolean["condition"]
            or any(abs(actual_color.get(key, 0) - value) > 1e-5 for key, value in expected_color.items())
        ):
            raise RuntimeError("Formatação condicional divergente em D/E.")
    if len(sheet.get("conditionalFormats", [])) < sum(map(len, OPTIONS.values())):
        raise RuntimeError("Regras de cor ausentes em D/E.")


def rclone_credentials():
    raw_token = os.environ.get("DRIVE_RCLONE_TOKEN")
    if not raw_token:
        raise SystemExit("Secret DRIVE_RCLONE_TOKEN indisponível.")
    try:
        token = json.loads(raw_token)
    except json.JSONDecodeError:
        raise SystemExit("DRIVE_RCLONE_TOKEN deve conter um objeto JSON OAuth.") from None
    if not isinstance(token, dict):
        raise SystemExit("DRIVE_RCLONE_TOKEN deve conter um objeto JSON OAuth.")
    fields = ("client_id", "client_secret", "refresh_token")
    missing = [field for field in fields if not isinstance(token.get(field), str) or not token[field].strip()]
    if missing:
        raise SystemExit(f"Campos OAuth ausentes em DRIVE_RCLONE_TOKEN: {', '.join(missing)}.")
    return Credentials(
        token=None,
        token_uri="https://oauth2.googleapis.com/token",
        scopes=["https://www.googleapis.com/auth/spreadsheets"],
        **{field: token[field] for field in fields},
    )


def main():
    credentials = rclone_credentials()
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
    api.batchUpdate(spreadsheetId=SPREADSHEET_ID, body={"requests": requests}).execute()
    verify(api, props["sheetId"], name, rows)
    print(f"OK | A1:F1 + dropdowns D/E aplicados | Aba: {title}")


if __name__ == "__main__":
    main()
