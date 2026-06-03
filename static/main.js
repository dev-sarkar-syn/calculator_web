function qs(id) {
    return document.getElementById(id);
}

function setResult(text) {
    qs('result').innerText = 'Result: ' + text;
}

function sendCalc() {
    var a = qs('a').value;
    var b = qs('b').value;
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

    var body = 'a=' + encodeURIComponent(a) + '&b=' + encodeURIComponent(b) + '&op=' + encodeURIComponent(op);
    xhr.send(body);
}

function attachEvent(el, ev, fn) {
    if (el.addEventListener) el.addEventListener(ev, fn, false);
    else if (el.attachEvent) el.attachEvent('on' + ev, fn);
}

attachEvent(window, 'load', function () {
    attachEvent(qs('go'), 'click', sendCalc);
    attachEvent(qs('a'), 'keypress', function (e) { if ((e || window.event).keyCode === 13) sendCalc(); });
    attachEvent(qs('b'), 'keypress', function (e) { if ((e || window.event).keyCode === 13) sendCalc(); });
});
