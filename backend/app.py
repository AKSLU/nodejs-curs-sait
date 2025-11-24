from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__)
CORS(app, supports_credentials=True)

app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///app.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# ---------------- Models ----------------
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(50), unique=True, nullable=False)
    password = db.Column(db.String(200), nullable=False)
    name = db.Column(db.String(100), nullable=False)
    position = db.Column(db.String(50), nullable=False)
    role = db.Column(db.String(20), default="user")  # user / admin
    courses = db.relationship("UserCourse", backref="user", lazy=True)
    requests = db.relationship("CourseRequest", backref="user", lazy=True)

class Course(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    lessons = db.relationship("Lesson", backref="course", lazy=True)
    requests = db.relationship("CourseRequest", backref="course", lazy=True)

class Lesson(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(100), nullable=False)
    video_url = db.Column(db.String(300), nullable=True)
    course_id = db.Column(db.Integer, db.ForeignKey('course.id'), nullable=False)

class UserCourse(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('course.id'), nullable=False)
    lessons_completed = db.Column(db.String, default="")

class CourseRequest(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    course_id = db.Column(db.Integer, db.ForeignKey('course.id'), nullable=False)
    status = db.Column(db.String(20), default="pending")  # pending / approved / rejected

# ---------------- Create tables ----------------
def create_tables():
    with app.app_context():
        db.create_all()
        # Очистка старых данных
        UserCourse.query.delete()
        Lesson.query.delete()
        CourseRequest.query.delete()
        Course.query.delete()
        User.query.delete()
        db.session.commit()

        # Добавляем админа и пользователя
        u1 = User(
            username="ivanov",
            password=generate_password_hash("admin1"),
            name="Иван Иванов",
            position="Админ",
            role="admin"
        )
        u2 = User(
            username="anna",
            password=generate_password_hash("password"),
            name="Анна Петрова",
            position="Менеджер",
            role="user"
        )
        db.session.add_all([u1, u2])
        db.session.commit()

        # Создаём курсы
        c1 = Course(title="Сварщик")
        c2 = Course(title="Менеджер")
        c3 = Course(title="Продавец")
        db.session.add_all([c1, c2, c3])
        db.session.commit()

        # Создаём уроки
        for course in [c1, c2, c3]:
            l1 = Lesson(title="Урок 1", course=course, video_url="https://www.youtube.com/embed/ScMzIvxBSi4")
            l2 = Lesson(title="Урок 2", course=course, video_url="https://www.youtube.com/embed/dQw4w9WgXcQ")
            db.session.add_all([l1, l2])
        db.session.commit()

# ---------------- API ----------------
@app.route("/api/login", methods=["POST"])
def login():
    data = request.json
    user = User.query.filter_by(username=data.get("username")).first()
    if user and check_password_hash(user.password, data.get("password")):
        user_courses = []
        for uc in user.courses:
            lessons = [int(x) for x in uc.lessons_completed.split(",") if x]
            user_courses.append({"id": uc.course_id, "lessonsCompleted": lessons})
        return jsonify({
            "success": True,
            "username": user.username,
            "name": user.name,
            "position": user.position,
            "role": user.role,
            "courses": user_courses
        })
    return jsonify({"success": False, "message": "Неверный логин или пароль"}), 401

@app.route("/api/courses", methods=["GET"])
def get_courses():
    courses = Course.query.all()
    result = []
    for c in courses:
        result.append({
            "id": c.id,
            "title": c.title,
            "lessons": [{"id": l.id, "title": l.title, "video_url": l.video_url} for l in c.lessons]
        })
    return jsonify(result)

# ---------------- Progress ----------------
@app.route("/api/progress", methods=["POST"])
def update_progress():
    data = request.json
    user = User.query.filter_by(username=data.get("username")).first()
    if not user:
        return jsonify({"message": "Пользователь не найден"}), 404
    course_id = data.get("courseId")
    lesson_id = data.get("lessonId")
    uc = UserCourse.query.filter_by(user_id=user.id, course_id=course_id).first()
    if not uc:
        uc = UserCourse(user_id=user.id, course_id=course_id, lessons_completed=str(lesson_id))
        db.session.add(uc)
    else:
        lessons = [int(x) for x in uc.lessons_completed.split(",") if x]
        if lesson_id not in lessons:
            lessons.append(lesson_id)
            uc.lessons_completed = ",".join(map(str, lessons))
    db.session.commit()
    return jsonify({"message": "Прогресс обновлен"})

# ---------------- Admin: Add Course / Lesson ----------------
@app.route("/api/admin/course", methods=["POST"])
def add_course():
    data = request.json
    if data.get("admin") != "admin":
        return jsonify({"error": "Доступ запрещён"}), 403
    course = Course(title=data.get("title"))
    db.session.add(course)
    db.session.commit()
    return jsonify({"message": "Курс добавлен"})

@app.route("/api/admin/lesson", methods=["POST"])
def add_lesson():
    data = request.json
    if data.get("admin") != "admin":
        return jsonify({"error": "Доступ запрещён"}), 403
    lesson = Lesson(
        title=data.get("title"),
        video_url=data.get("video_url"),
        course_id=data.get("course_id")
    )
    db.session.add(lesson)
    db.session.commit()
    return jsonify({"message": "Урок добавлен"})

# ---------------- Admin: Approve / Reject Course Requests ----------------
@app.route("/api/request_course", methods=["POST"])
def request_course():
    data = request.json
    user = User.query.filter_by(username=data.get("username")).first()
    if not user:
        return jsonify({"message": "Пользователь не найден"}), 404
    course_id = data.get("courseId")
    existing = CourseRequest.query.filter_by(user_id=user.id, course_id=course_id).first()
    if existing:
        return jsonify({"message": "Заявка уже существует"}), 400
    request_obj = CourseRequest(user_id=user.id, course_id=course_id)
    db.session.add(request_obj)
    db.session.commit()
    return jsonify({"message": "Заявка отправлена"})

@app.route("/api/admin/course_requests", methods=["GET"])
def get_course_requests():
    requests = CourseRequest.query.filter_by(status="pending").all()
    result = []
    for r in requests:
        result.append({
            "id": r.id,
            "user_id": r.user_id,
            "username": r.user.username,
            "course_id": r.course_id,
            "course_title": r.course.title
        })
    return jsonify(result)

@app.route("/api/admin/course_requests/<int:req_id>", methods=["POST"])
def approve_course_request(req_id):
    data = request.json
    status = data.get("status")  # approved / rejected
    req_obj = CourseRequest.query.get(req_id)
    if not req_obj:
        return jsonify({"message": "Заявка не найдена"}), 404
    req_obj.status = status
    db.session.commit()
    if status == "approved":
        uc = UserCourse(user_id=req_obj.user_id, course_id=req_obj.course_id)
        db.session.add(uc)
        db.session.commit()
    return jsonify({"message": f"Заявка {status}"})

# ---------------- Profile ----------------
@app.route("/api/profile/<username>", methods=["GET", "PUT"])
def profile(username):
    user = User.query.filter_by(username=username).first()
    if not user:
        return jsonify({"message": "Пользователь не найден"}), 404
    if request.method == "GET":
        user_courses = []
        for uc in user.courses:
            lessons = [int(x) for x in uc.lessons_completed.split(",") if x]
            user_courses.append({"id": uc.course_id, "lessonsCompleted": lessons})
        return jsonify({
            "username": user.username,
            "name": user.name,
            "position": user.position,
            "role": user.role,
            "courses": user_courses
        })
    else:
        data = request.json
        if "name" in data: user.name = data["name"]
        if "username" in data: user.username = data["username"]
        if "password" in data: user.password = generate_password_hash(data["password"])
        db.session.commit()
        return jsonify({"message": "Профиль обновлен"})

# ---------------- Run ----------------
if __name__ == "__main__":
    create_tables()
    app.run(host="0.0.0.0", port=5000)
