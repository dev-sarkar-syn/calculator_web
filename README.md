# Calculator + Data Processor

A small Flask app with an IE-compatible frontend that now supports:

- Batch calculations using comma-separated lists
- Statistical summaries for numeric data: `sum`, `mean`, `median`, `stddev`, `min`, `max`
- Calculation history with CSV export

Run locally and open in a browser at `http://localhost:5000`.

Quick start (Windows):

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
python app.py
```

Then open `http://localhost:5000`.

Usage:

- Select `Calc` mode for standard arithmetic and batch operations.
- Use comma-separated values in the input fields for elementwise math.
- Select `Stats` mode and enter numbers in the first field to compute summary metrics.
- Export history with the `Export CSV` button.
