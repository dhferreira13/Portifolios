"""Export the eight public portfolio fields from the configured Sheets tab."""

import json
from pathlib import Path
from urllib.parse import urlsplit

from googleapiclient.discovery import build

from setup_sheet import HEADERS, SHEET_ID, SPREADSHEET_ID, load_credentials

DESTINATION = Path(__file__).resolve().parents[1] / "public/data/portfolio.json"
FIELDS = ("title", "subtitle", "outlet", "url", "type", "desk", "customDesk", "highlight")


def cell_value(cell):
    return cell.get("formattedValue", "").strip()


def public_url(value):
    try:
        parsed = urlsplit(value)
        if parsed.scheme in {"https", "http"} and parsed.hostname:
            return value
    except ValueError:
        pass
    return ""


def articles_from(rows):
    if not rows or tuple(map(cell_value, rows[0].get("values", []))) != HEADERS:
        raise RuntimeError("Cabeçalho A1:H1 divergente. Execute o workflow de atualização da planilha.")
    articles = []
    for row in rows[1:]:
        cells = row.get("values", [])[:len(FIELDS)]
        cells += [{}] * (len(FIELDS) - len(cells))
        article = dict(zip(FIELDS, map(cell_value, cells)))
        if article["title"]:
            article["url"] = public_url(cells[3].get("hyperlink") or article["url"])
            articles.append(article)
    return articles


def main():
    api = build("sheets", "v4", credentials=load_credentials(), cache_discovery=False).spreadsheets()
    response = api.getByDataFilter(
        spreadsheetId=SPREADSHEET_ID,
        body={"dataFilters": [{"gridRange": {
            "sheetId": SHEET_ID, "startColumnIndex": 0, "endColumnIndex": len(HEADERS),
        }}]},
        fields="sheets(data(rowData(values(formattedValue,hyperlink))))",
    ).execute()
    rows = response["sheets"][0]["data"][0].get("rowData", [])
    articles = articles_from(rows)
    DESTINATION.write_text(json.dumps(articles, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Acervo: {len(articles)} matérias.")


if __name__ == "__main__":
    main()
