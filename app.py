from datetime import datetime
from flask import Flask, request, jsonify, render_template
from statistics import mean, median, stdev

app = Flask(__name__, template_folder='templates', static_folder='static')

history = []


def parse_number_list(value):
    if not value:
        return []
    parts = [item.strip() for item in value.replace(';', ',').split(',') if item.strip()]
    values = []
    for item in parts:
        try:
            values.append(float(item))
        except ValueError:
            raise ValueError('invalid number in list: {}'.format(item))
    return values


def parse_scalar_or_list(value):
    if ',' in value or ';' in value:
        return parse_number_list(value)
    try:
        return float(value)
    except ValueError:
        raise ValueError('invalid number: {}'.format(value))


def compute_scalar(a, b, op):
    if op == '+':
        return a + b
    if op == '-':
        return a - b
    if op == '*':
        return a * b
    if op == '/':
        if b == 0:
            raise ValueError('division by zero')
        return a / b
    if op == '^':
        return a ** b
    raise ValueError('unsupported operation: {}'.format(op))


def compute_operation(a, b, op):
    if isinstance(a, list) and isinstance(b, list):
        if len(a) != len(b):
            raise ValueError('list lengths must match')
        return [compute_scalar(x, y, op) for x, y in zip(a, b)]
    if isinstance(a, list):
        return [compute_scalar(x, b, op) for x in a]
    if isinstance(b, list):
        return [compute_scalar(a, y, op) for y in b]
    return compute_scalar(a, b, op)


def compute_stats(values, op):
    if not values:
        raise ValueError('no numbers provided')
    if op == 'sum':
        return sum(values)
    if op == 'mean':
        return mean(values)
    if op == 'median':
        return median(values)
    if op == 'stddev':
        return stdev(values) if len(values) > 1 else 0.0
    if op == 'min':
        return min(values)
    if op == 'max':
        return max(values)
    raise ValueError('unsupported stat operation: {}'.format(op))


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/calc', methods=['POST'])
def calc():
    mode = request.form.get('mode', 'calc')
    op = request.form.get('op', '+')
    try:
        if mode == 'stats':
            values = parse_number_list(request.form.get('a', ''))
            res = compute_stats(values, op)
            record = {
                'when': datetime.utcnow().isoformat() + 'Z',
                'mode': 'stats',
                'operation': op,
                'input': request.form.get('a', ''),
                'result': res,
            }
        else:
            a = parse_scalar_or_list(request.form.get('a', '0'))
            b = parse_scalar_or_list(request.form.get('b', '0'))
            res = compute_operation(a, b, op)
            record = {
                'when': datetime.utcnow().isoformat() + 'Z',
                'mode': 'calc',
                'operation': op,
                'a': request.form.get('a', '0'),
                'b': request.form.get('b', '0'),
                'result': res,
            }

        history.insert(0, record)
        if len(history) > 40:
            history.pop()
        return jsonify({'result': res})
    except ValueError as exc:
        return jsonify({'error': str(exc)}), 400
    except Exception as exc:
        return jsonify({'error': str(exc)}), 500


@app.route('/history')
def get_history():
    return jsonify({'history': history})


if __name__ == '__main__':
    app.run(debug=True)
