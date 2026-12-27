from flask import Flask

app = Flask(__name__)


@app.get("/")
def index():
    return "Hello from Flask!"


if __name__ == "__main__":
    # Port 5000 is often taken by AirPlay Receiver on macOS.
    app.run(port=5001, debug=True)
