from flask import Flask, request, jsonify, render_template

app = Flask(__name__, template_folder='templates', static_folder='static')


@app.route('/')
def index():
    return render_template('index.html')


@app.route('/calc', methods=['POST'])
def calc():
    try:
        a = float(request.form.get('a', '0'))
        b = float(request.form.get('b', '0'))
        op = request.form.get('op', '+')
    except ValueError:
        return jsonify({'error': 'invalid number'}), 400

    try:
        if op == '+':
            res = a + b
        elif op == '-':
            res = a - b
        elif op == '*':
            res = a * b
        elif op == '/':
            if b == 0:
                return jsonify({'error': 'division by zero'}), 400
            res = a / b
        elif op == '^':
            res = a ** b
        else:
            return jsonify({'error': 'unsupported operation'}), 400

        return jsonify({'result': res})
    except Exception as e:
        return jsonify({'error': str(e)}), 500


if __name__ == '__main__':
    app.run(debug=True)
