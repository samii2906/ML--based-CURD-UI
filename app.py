from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from model import predict_result

app = Flask(__name__)

# SQLite Database Configuration
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///students.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# Student Table
class Student(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100))
    marks = db.Column(db.Integer)
    attendance = db.Column(db.Integer)
    result = db.Column(db.String(20))

# Create Database
with app.app_context():
    db.create_all()

# Home Page
@app.route("/")
def home():
    return render_template("index.html")

# READ
@app.route("/students", methods=["GET"])
def get_students():

    students = Student.query.all()

    data = []

    for student in students:
        data.append({
            "id": student.id,
            "name": student.name,
            "marks": student.marks,
            "attendance": student.attendance,
            "result": student.result
        })

    return jsonify(data)

# CREATE
@app.route("/students", methods=["POST"])
def create_student():

    student_data = request.json

    result = predict_result(
        student_data["marks"],
        student_data["attendance"]
    )

    student = Student(
        name=student_data["name"],
        marks=student_data["marks"],
        attendance=student_data["attendance"],
        result=result
    )

    db.session.add(student)
    db.session.commit()

    return jsonify({
        "message": "Student Added Successfully"
    })

# UPDATE
@app.route("/students/<int:id>", methods=["PUT"])
def update_student(id):

    student = Student.query.get(id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    data = request.json

    student.name = data["name"]
    student.marks = data["marks"]
    student.attendance = data["attendance"]

    student.result = predict_result(
        data["marks"],
        data["attendance"]
    )

    db.session.commit()

    return jsonify({
        "message": "Student Updated Successfully"
    })

# DELETE
@app.route("/students/<int:id>", methods=["DELETE"])
def delete_student(id):

    student = Student.query.get(id)

    if not student:
        return jsonify({"error": "Student not found"}), 404

    db.session.delete(student)
    db.session.commit()

    return jsonify({
        "message": "Student Deleted Successfully"
    })

if __name__ == "__main__":
    app.run(debug=True)