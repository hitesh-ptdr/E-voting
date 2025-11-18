# backend/app.py
from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_jwt_extended import (
    JWTManager,
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt,
    verify_jwt_in_request 
)
from werkzeug.security import generate_password_hash, check_password_hash
from datetime import datetime, timedelta, timezone
import os
import uuid
from flask_cors import CORS
from dotenv import load_dotenv
from urllib.parse import quote_plus

load_dotenv()

app = Flask(__name__)
CORS(app, resources={r"/*": {"origins": "*"}})

# --- DATABASE CONFIG ---
DB_USER = os.getenv('DB_USER', 'root')
DB_PASS = os.getenv('DB_PASS', '')
DB_HOST = os.getenv('DB_HOST', '127.0.0.1')
DB_PORT = os.getenv('DB_PORT', '3306')
DB_NAME = os.getenv('DB_NAME', 'evote')

db_pass_quoted = quote_plus(DB_PASS)
app.config['SQLALCHEMY_DATABASE_URI'] = f"mysql+pymysql://{DB_USER}:{db_pass_quoted}@{DB_HOST}:{DB_PORT}/{DB_NAME}"
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['JWT_SECRET_KEY'] = os.getenv('JWT_SECRET_KEY', 'change-me-please')

db = SQLAlchemy(app)
jwt = JWTManager(app)

# ---------------- Models ----------------
class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(100), unique=True, nullable=False)
    voter_id = db.Column(db.String(60), unique=True, nullable=True)
    password_hash = db.Column(db.String(255), nullable=False)
    is_admin = db.Column(db.Boolean, default=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Election(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)
    starts_at = db.Column(db.DateTime)
    ends_at = db.Column(db.DateTime)
    created_by = db.Column(db.Integer, db.ForeignKey('user.id'))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

class Candidate(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    election_id = db.Column(db.Integer, db.ForeignKey('election.id'), nullable=False)
    name = db.Column(db.String(200), nullable=False)
    description = db.Column(db.Text)

class Vote(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    election_id = db.Column(db.Integer, db.ForeignKey('election.id'), nullable=False)
    candidate_id = db.Column(db.Integer, db.ForeignKey('candidate.id'), nullable=False)
    voted_at = db.Column(db.DateTime, default=datetime.utcnow)
    __table_args__ = (db.UniqueConstraint('user_id', 'election_id', name='ux_user_election'),)

# ---------------- Helpers ----------------
def hash_pwd(pwd): return generate_password_hash(pwd)
def verify_pwd(pwd, h): return check_password_hash(h, pwd)

def parse_iso_safe(s):
    if not s: return None
    try:
        return datetime.fromisoformat(s.replace("Z", "+00:00"))
    except Exception:
        return None

def generate_voter_id():
    short = uuid.uuid4().hex[:8]
    return f"VID-{short}"

def status_for_election(e: Election):
    now = datetime.utcnow().replace(tzinfo=timezone.utc)
    starts = e.starts_at.replace(tzinfo=timezone.utc) if e.starts_at else None
    ends = e.ends_at.replace(tzinfo=timezone.utc) if e.ends_at else None
    if starts and now < starts:
        return "upcoming"
    if starts and ends and starts <= now <= ends:
        return "ongoing"
    return "closed"

def build_me_from_jwt():
    uid = get_jwt_identity()
    claims = get_jwt() or {}
    try:
        uid_int = int(uid) if uid is not None else None
    except Exception:
        uid_int = None
    return {
        "id": uid_int,
        "username": claims.get("username"),
        "is_admin": bool(claims.get("is_admin", False)),
        "voter_id": claims.get("voter_id")
    }

# ---------------- Routes ----------------
@app.route('/api/ping')
def ping(): return jsonify({'msg':'pong'})

# Register (voter)
@app.route('/api/register', methods=['POST', 'OPTIONS'])
def register():
    if request.method == 'OPTIONS': return jsonify({}), 200
    data = request.json or {}
    username = (data.get('username') or "").strip()
    password = data.get('password') or ""
    if not username or not password:
        return jsonify({'msg':'invalid payload'}), 400
    if User.query.filter_by(username=username).first():
        return jsonify({'msg':'username exists'}), 400

    voter_id = generate_voter_id()
    while User.query.filter_by(voter_id=voter_id).first():
        voter_id = generate_voter_id()

    u = User(username=username, voter_id=voter_id, password_hash=hash_pwd(password), is_admin=False)
    db.session.add(u); db.session.commit()
    return jsonify({'msg':'registered','voter_id': voter_id}), 200

# Voter login (voter_id)
@app.route('/api/voter/login', methods=['POST', 'OPTIONS'])
def voter_login():
    if request.method == 'OPTIONS': return jsonify({}), 200
    data = request.json or {}
    voter_id = (data.get('voter_id') or "").strip()
    password = data.get('password') or ""
    if not voter_id or not password:
        return jsonify({'msg':'voter_id and password required'}), 400

    u = User.query.filter_by(voter_id=voter_id).first()
    if not u or not verify_pwd(password, u.password_hash):
        return jsonify({'msg':'bad credentials'}), 401

    additional = {"username": u.username, "is_admin": u.is_admin, "voter_id": u.voter_id}
    token = create_access_token(identity=str(u.id), additional_claims=additional, expires_delta=timedelta(hours=8))
    user_info = {"id": u.id, "username": u.username, "is_admin": u.is_admin, "voter_id": u.voter_id}
    return jsonify({'access_token': token, 'token': token, 'user': user_info}), 200

# Admin register (protected by ADMIN_CREATE_KEY)
@app.route('/api/admin/register', methods=['POST', 'OPTIONS'])
def admin_register():
    if request.method == 'OPTIONS': return jsonify({}), 200
    data = request.json or {}
    username = (data.get('username') or "").strip()
    password = data.get('password') or ""
    admin_key = data.get('admin_key') or ""
    if not username or not password or not admin_key:
        return jsonify({'msg':'username, password and admin_key required'}), 400
    expected = os.getenv('ADMIN_CREATE_KEY', 'letmein')
    if admin_key != expected:
        return jsonify({'msg':'invalid admin key'}), 403
    if User.query.filter_by(username=username).first():
        return jsonify({'msg':'username exists'}), 400
    u = User(username=username, password_hash=hash_pwd(password), is_admin=True)
    db.session.add(u); db.session.commit()
    return jsonify({'msg':'admin registered'}), 201

# Generic login (username/password) - works for admin if created that way
@app.route('/api/login', methods=['POST', 'OPTIONS'])
def login():
    if request.method == 'OPTIONS': return jsonify({}), 200
    data = request.json or {}
    username = (data.get('username') or "").strip()
    password = data.get('password') or ""
    if not username or not password: return jsonify({'msg':'invalid payload'}), 400
    u = User.query.filter_by(username=username).first()
    if not u or not verify_pwd(password, u.password_hash):
        return jsonify({'msg':'bad credentials'}), 401
    additional = {"username": u.username, "is_admin": u.is_admin, "voter_id": u.voter_id}
    token = create_access_token(identity=str(u.id), additional_claims=additional, expires_delta=timedelta(hours=8))
    user_info = {"id": u.id, "username": u.username, "is_admin": u.is_admin, "voter_id": u.voter_id}
    return jsonify({'access_token': token, 'token': token, 'user': user_info}), 200

# Me
@app.route('/api/me', methods=['GET'])
@jwt_required()
def me_api():
    me = build_me_from_jwt()
    return jsonify(me), 200

# My votes
@app.route('/api/myvotes', methods=['GET'])
@jwt_required()
def my_votes():
    me = build_me_from_jwt()
    rows = Vote.query.filter_by(user_id=me['id']).all()
    out = [{'election_id': r.election_id, 'candidate_id': r.candidate_id, 'voted_at': r.voted_at.isoformat()} for r in rows]
    return jsonify(out)

# List elections
@app.route('/api/elections', methods=['GET', 'OPTIONS'])
def list_elections():
    if request.method == 'OPTIONS': return jsonify({}), 200
    q = Election.query.order_by(Election.created_at.desc()).all()
    out = []
    for e in q:
        out.append({
            'id': e.id,
            'title': e.title,
            'description': e.description,
            'starts_at': e.starts_at.isoformat() if e.starts_at else None,
            'ends_at': e.ends_at.isoformat() if e.ends_at else None,
            'status': status_for_election(e)
        })
    return jsonify(out)

# Get election
@app.route('/api/election/<int:eid>', methods=['GET', 'OPTIONS'])
def get_election(eid):
    if request.method == 'OPTIONS': return jsonify({}), 200
    e = Election.query.get_or_404(eid)
    cs = Candidate.query.filter_by(election_id=e.id).all()
    return jsonify({
        'id': e.id,
        'title': e.title,
        'description': e.description,
        'starts_at': e.starts_at.isoformat() if e.starts_at else None,
        'ends_at': e.ends_at.isoformat() if e.ends_at else None,
        'status': status_for_election(e),
        'candidates': [{'id':c.id,'name':c.name,'description':c.description} for c in cs]
    })

# Create election (admin)
@app.route('/api/election', methods=['POST', 'OPTIONS'])
@jwt_required()
def create_election():
    if request.method == 'OPTIONS': return jsonify({}), 200
    me = build_me_from_jwt()
    if not me.get('is_admin'):
        return jsonify({'msg':'admin only'}), 403
    d = request.json or {}
    title = d.get('title')
    if not isinstance(title, str) or not title.strip():
        return jsonify({'msg':'title required and must be a string'}), 422
    candidates = d.get('candidates', [])
    if not isinstance(candidates, list) or not any(isinstance(c.get('name'), str) and c.get('name').strip() for c in candidates):
        return jsonify({'msg':'at least one candidate with a name required'}), 422
    e = Election(
        title=title.strip(),
        description=(d.get('description') or None),
        starts_at=parse_iso_safe(d.get('starts_at')),
        ends_at=parse_iso_safe(d.get('ends_at')),
        created_by=me['id']
    )
    db.session.add(e)
    db.session.flush()
    for c in candidates:
        name = (c.get('name') or '').strip()
        desc = c.get('description') or None
        if name:
            db.session.add(Candidate(election_id=e.id, name=name, description=desc))
    db.session.commit()
    return jsonify({'msg':'created','id':e.id}), 201

# Update election (admin)
@app.route('/api/election/<int:eid>', methods=['PUT', 'OPTIONS'])
@jwt_required()
def update_election(eid):
    if request.method == 'OPTIONS': return jsonify({}), 200
    me = build_me_from_jwt()
    if not me.get('is_admin'):
        return jsonify({'msg':'admin only'}), 403
    e = Election.query.get_or_404(eid)
    d = request.json or {}
    title = d.get('title'); description = d.get('description'); starts = parse_iso_safe(d.get('starts_at')); ends = parse_iso_safe(d.get('ends_at'))
    candidates = d.get('candidates', [])
    if title and isinstance(title, str) and title.strip():
        e.title = title.strip()
    e.description = description or e.description
    e.starts_at = starts
    e.ends_at = ends
    Candidate.query.filter_by(election_id=e.id).delete()
    for c in candidates:
        name = (c.get('name') or '').strip()
        desc = c.get('description') or None
        if name:
            db.session.add(Candidate(election_id=e.id, name=name, description=desc))
    db.session.commit()
    return jsonify({'msg':'updated'}), 200

# Delete election (admin)
@app.route('/api/election/<int:eid>', methods=['DELETE', 'OPTIONS'])
@jwt_required()
def delete_election(eid):
    if request.method == 'OPTIONS': return jsonify({}), 200
    me = build_me_from_jwt()
    if not me.get('is_admin'):
        return jsonify({'msg':'admin only'}), 403
    e = Election.query.get_or_404(eid)
    Candidate.query.filter_by(election_id=e.id).delete()
    Vote.query.filter_by(election_id=e.id).delete()
    db.session.delete(e); db.session.commit()
    return jsonify({'msg':'deleted'}), 200

# Vote
@app.route('/api/election/<int:eid>/vote', methods=['POST', 'OPTIONS'])
@jwt_required()
def vote(eid):
    if request.method == 'OPTIONS': return jsonify({}), 200
    me = build_me_from_jwt()
    if not me or not me.get('id'):
        return jsonify({'msg':'invalid token identity'}), 401
    data = request.json or {}
    candidate_id = data.get('candidate_id')
    if not candidate_id:
        return jsonify({'msg':'candidate_id required'}), 422
    e = Election.query.get_or_404(eid)
    now = datetime.utcnow().replace(tzinfo=timezone.utc)
    starts = e.starts_at.replace(tzinfo=timezone.utc) if e.starts_at else None
    ends = e.ends_at.replace(tzinfo=timezone.utc) if e.ends_at else None
    if starts and now < starts:
        return jsonify({'msg':'voting not started'}), 400
    if ends and now > ends:
        return jsonify({'msg':'voting ended'}), 400
    existing = Vote.query.filter_by(user_id=me['id'], election_id=eid).first()
    if existing:
        return jsonify({'msg':'already voted'}), 400
    c = Candidate.query.filter_by(id=candidate_id, election_id=eid).first()
    if not c:
        return jsonify({'msg':'invalid candidate'}), 400
    v = Vote(user_id=me['id'], election_id=eid, candidate_id=c.id)
    db.session.add(v); db.session.commit()
    return jsonify({'msg':'vote recorded'}), 201

# Results: only if closed OR admin
@app.route('/api/election/<int:eid>/results', methods=['GET', 'OPTIONS'])
def results(eid):
    if request.method == 'OPTIONS': return jsonify({}), 200
    e = Election.query.get_or_404(eid)
    status = status_for_election(e)
    admin_view = False
    try:
        verify_jwt_in_request()
        claims = get_jwt() or {}
        admin_view = bool(claims.get('is_admin', False))
    except Exception:
        admin_view = False
    if not admin_view and status != "closed":
        return jsonify({'msg':'results not available'}), 403
    rows = db.session.query(Candidate.id, Candidate.name, db.func.count(Vote.id).label('votes'))\
        .join(Vote, Vote.candidate_id == Candidate.id, isouter=True)\
        .filter(Candidate.election_id == eid).group_by(Candidate.id).all()
    out = [{'candidate_id': r[0], 'name': r[1], 'votes': int(r[2])} for r in rows]
    return jsonify(out)

# Dev helper: create default admin if no users
def create_default_admin():
    if User.query.count() == 0:
        username = os.getenv('DEV_ADMIN_USER', 'admin')
        password = os.getenv('DEV_ADMIN_PASS', 'admin123')
        u = User(username=username, password_hash=hash_pwd(password), is_admin=True)
        db.session.add(u); db.session.commit()
        print(f">>> Created dev admin: {username}/{password}")

if __name__ == '__main__':
    with app.app_context():
        db.create_all()
        create_default_admin()
    app.run(host='0.0.0.0', port=5000, debug=True)
