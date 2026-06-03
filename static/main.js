function qs(id) {
    return document.getElementById(id);
}

function setResult(text) {
    qs('result').innerText = 'Result: ' + text;
}

var historyRecords = [];

function updateModeUI() {
    var mode = qs('mode').value;
    var op = qs('op');
    var b = qs('b');
    var help = qs('help');

    if (mode === 'stats') {
        b.style.display = 'none';
        op.innerHTML = '<option value="sum">sum</option><option value="mean">mean</option><option value="median">median</option><option value="stddev">stddev</option><option value="min">min</option><option value="max">max</option>';
        help.innerText = 'Enter comma-separated numbers in the first field and choose a statistic.';
    } else {
        b.style.display = 'inline-block';
        op.innerHTML = '<option value="+">+</option><option value="-">-</option><option value="*">*</option><option value="/">/</option><option value="^">^</option>';
        help.innerText = 'Use comma-separated values in both inputs for batch calculations, or single numbers for scalar operations.';
    }
}

function setHistory(records) {
    historyRecords = records;
    var historyEl = qs('history');
    if (!records.length) {
        historyEl.innerText = 'No history yet.';
        return;
    }
    historyEl.innerHTML = '';
    for (var i = 0; i < records.length; i++) {
        var rec = records[i];
        var item = document.createElement('div');
        item.className = 'history-item';
        var content = rec.when + ' | ' + rec.mode + ' | ' + rec.operation + ' | ';
        if (rec.mode === 'stats') {
            content += 'input=' + rec.input + ' => ' + rec.result;
        } else {
            content += 'a=' + rec.a + ' b=' + rec.b + ' => ' + JSON.stringify(rec.result);
        }
        item.innerText = content;
        historyEl.appendChild(item);
    }
}

function fetchHistory() {
    var xhr = new XMLHttpRequest();
    xhr.open('GET', '/history', true);
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    setHistory(data.history || []);
                } catch (e) {
                    setResult('history parse error');
                }
            }
        }
    };
    xhr.send();
}

function exportHistory() {
    if (!historyRecords.length) {
        setResult('No history to export');
        return;
    }
    var rows = ['when,mode,operation,input,a,b,result'];
    for (var i = 0; i < historyRecords.length; i++) {
        var rec = historyRecords[i];
        var row = [rec.when, rec.mode, rec.operation, rec.input || '', rec.a || '', rec.b || '', JSON.stringify(rec.result)];
        rows.push(row.map(function (value) { return '"' + String(value).replace(/"/g, '""') + '"'; }).join(','));
    }
    var csv = rows.join('\n');
    var link = document.createElement('a');
    link.href = 'data:text/csv;charset=utf-8,' + encodeURIComponent(csv);
    link.download = 'calculator_history.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function sendCalc() {
    var a = qs('a').value;
    var b = qs('b').value;
    var mode = qs('mode').value;
    var op = qs('op').value;

    var xhr = new XMLHttpRequest();
    xhr.open('POST', '/calc', true);
    xhr.setRequestHeader('Content-Type', 'application/x-www-form-urlencoded');
    xhr.onreadystatechange = function () {
        if (xhr.readyState === 4) {
            if (xhr.status === 200) {
                try {
                    var data = JSON.parse(xhr.responseText);
                    setResult(data.result);
                    fetchHistory();
                } catch (e) {
                    setResult('parse error');
                }
            } else {
                try {
                    var err = JSON.parse(xhr.responseText);
                    setResult('Error: ' + (err.error || xhr.status));
                } catch (e) {
                    setResult('Error: ' + xhr.status);
                }
            }
        }
    };

    var body = 'mode=' + encodeURIComponent(mode) + '&op=' + encodeURIComponent(op) + '&a=' + encodeURIComponent(a);
    if (mode !== 'stats') {
        body += '&b=' + encodeURIComponent(b);
    }
    xhr.send(body);
}

function attachEvent(el, ev, fn) {
    if (el.addEventListener) el.addEventListener(ev, fn, false);
    else if (el.attachEvent) el.attachEvent('on' + ev, fn);
}

attachEvent(window, 'load', function () {
    attachEvent(qs('go'), 'click', sendCalc);
    attachEvent(qs('export'), 'click', exportHistory);
    attachEvent(qs('mode'), 'change', updateModeUI);
    attachEvent(qs('a'), 'keypress', function (e) { if ((e || window.event).keyCode === 13) sendCalc(); });
    attachEvent(qs('b'), 'keypress', function (e) { if ((e || window.event).keyCode === 13) sendCalc(); });
    updateModeUI();
    fetchHistory();
});
