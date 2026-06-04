from docx import Document
from docx.shared import Pt
from datetime import datetime

report_path = "webapp/diagnosis_report.docx"
now = datetime.utcnow().strftime("%Y-%m-%d %H:%M:%S UTC")

content = {
    "title": "Diagnosis Report — OrdersApp OData Retrieval Issue",
    "summary": (
        "This document summarizes the diagnosis and fixes applied to resolve the issue where data from the Northwind/OData service was not being retrieved in the OrdersApp."
    ),
    "findings": [
        "A MockServer was started in `webapp/Component.js` configured for the path /odata/sampleService/.",
        "The application default model (in `webapp/manifest.json`) was pointing to `mainService` (\"/V2/Northwind/Northwind.svc/\"). Because of this, requests made by the app were sent to /V2/Northwind, not to the mock server's /odata/sampleService/ path, so the MockServer did not intercept them.",
        "The controller `webapp/controller/Home.controller.js` created and set a local JSONModel as the default view model, overriding any ODataModel bound as the app default. This prevented bindings to `/Orders` from using the OData model.",
        "The `webapp/view/Home.view.xml` was originally bound to local JSON data (`/Orders`) or later to `/Products` when mock changes were attempted; columns did not match the Northwind `Orders` entity in the final app.
    "],
    "actions_taken": [
        "Temporarily added `sampleService` to `manifest.json` and made it the default model to quickly validate the MockServer data (this helped confirm mock data and metadata worked).",
        "Removed MockServer usage from `webapp/Component.js` so the running app would use the real OData service configured in the manifest.",
        "Reverted `webapp/manifest.json` to use `mainService` as the default model (the Northwind service URL `/V2/Northwind/Northwind.svc/`).",
        "Removed the local JSONModel creation in `webapp/controller/Home.controller.js` so the ODataModel is used for data bindings.",
        "Restored `webapp/view/Home.view.xml` to bind its table to `/Orders` and recreated appropriate columns for `OrderID`, `CustomerID`, `ShipName`, `ShipCity`, and `ShipCountry`.",
        "Verified the dev server proxy configuration in `ui5.yaml` already forwards `/V2` to the public OData endpoint `https://services.odata.org/V2`, allowing local development without CORS issues."
    ],
    "files_modified": [
        ("webapp/manifest.json", "Reverted default model to `mainService` and removed temporary `sampleService` data source."),
        ("webapp/Component.js", "Removed MockServer import and mock setup so the app uses the real service from the manifest."),
        ("webapp/controller/Home.controller.js", "Stopped setting a local JSONModel as the default model to allow ODataModel usage."),
        ("webapp/view/Home.view.xml", "Bound the table to `/Orders` and restored columns to match the Northwind `Order` entity."),
        ("ui5.yaml", "Contains proxy config that forwards `/V2` to `https://services.odata.org/V2`. No change required; noted for testing steps.")
    ],
    "test_steps": [
        "Run the local dev server with the proxy enabled:",
        "npm run start",
        "Open the app (the start script opens it) and confirm the Home table shows entries from Northwind `/Orders`.",
        "If the table is empty, open the browser DevTools Network tab and confirm requests to `/V2/Northwind/Northwind.svc/Orders` return 200 responses. If blocked, ensure the ui5 server is running and that `ui5.yaml` proxy is active."
    ],
    "notes_and_recommendations": [
        "If you prefer to use a MockServer for offline testing, either: (a) change the MockServer in `Component.js` to mock the same path as the manifest's `mainService` (`/V2/Northwind/...`), or (b) add the `sampleService` data source and set it as the default model in the manifest when running locally with mocks.",
        "Keep `ui5.yaml` proxy configuration for seamless local use of the public Northwind service."
    ]
}

# Build the document
doc = Document()
style = doc.styles['Normal']
font = style.font
font.name = 'Calibri'
font.size = Pt(11)

doc.add_heading(content['title'], level=1)

doc.add_paragraph(f"Generated: {now}")

doc.add_heading('Summary', level=2)
doc.add_paragraph(content['summary'])

doc.add_heading('Findings', level=2)
for f in content['findings']:
    doc.add_paragraph(f, style='List Bullet')

doc.add_heading('Actions Taken', level=2)
for a in content['actions_taken']:
    doc.add_paragraph(a, style='List Number')

doc.add_heading('Files Modified', level=2)
for fname, desc in content['files_modified']:
    p = doc.add_paragraph()
    p.add_run(fname + ': ').bold = True
    p.add_run(desc)

doc.add_heading('Test Steps', level=2)
for t in content['test_steps']:
    if t == 'Run the local dev server with the proxy enabled:':
        doc.add_paragraph(t)
    else:
        doc.add_paragraph(t, style='List Bullet')

doc.add_heading('Notes and Recommendations', level=2)
for n in content['notes_and_recommendations']:
    doc.add_paragraph(n, style='List Bullet')

# Save the document
try:
    doc.save(report_path)
    print(f"Report written to {report_path}")
except Exception as e:
    print(f"Failed to write report: {e}")
