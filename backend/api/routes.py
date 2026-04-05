# routes.py
import sqlite3
from flask import Blueprint, request, jsonify
from api import models

api = Blueprint("api", __name__)


def _handle(err):
    if isinstance(err, sqlite3.IntegrityError):
        return jsonify({"error": str(err)}), 400
    if isinstance(err, KeyError):
        return jsonify({"error": f"Missing field: {err}"}), 400
    return jsonify({"error": str(err)}), 500


@api.route("/search", methods=["POST"])
def search_rooms():
    try:
        criteria = request.json or {}
        rooms = models.get_available_rooms(criteria)
        return jsonify({"rooms": rooms})
    except Exception as e:
        return _handle(e)


@api.route("/reference/chains", methods=["GET"])
def ref_chains():
    try:
        return jsonify({"chains": models.get_hotel_chains()})
    except Exception as e:
        return _handle(e)


@api.route("/reference/categories", methods=["GET"])
def ref_categories():
    try:
        return jsonify({"categories": models.get_hotel_categories()})
    except Exception as e:
        return _handle(e)


@api.route("/reference/employees", methods=["GET"])
def ref_employees():
    try:
        return jsonify({"employees": models.get_employees_simple()})
    except Exception as e:
        return _handle(e)


@api.route("/views/available-by-area", methods=["GET"])
def view_available_area():
    try:
        return jsonify({"rows": models.get_view_available_rooms_per_area()})
    except Exception as e:
        return _handle(e)


@api.route("/views/room-capacity", methods=["GET"])
def view_room_capacity():
    try:
        return jsonify({"rows": models.get_view_room_capacity_aggregate()})
    except Exception as e:
        return _handle(e)


@api.route("/book", methods=["POST"])
def book_room_api():
    try:
        return jsonify(models.book_room(request.json))
    except Exception as e:
        return _handle(e)


@api.route("/rent", methods=["POST"])
def rent_room_api():
    try:
        return jsonify(models.rent_room(request.json))
    except Exception as e:
        return _handle(e)


@api.route("/reservations", methods=["GET"])
def reservations_list():
    try:
        return jsonify({"reservations": models.list_reservations()})
    except Exception as e:
        return _handle(e)


@api.route("/checkin", methods=["POST"])
def checkin_api():
    try:
        data = request.json
        result = models.checkin_reservation(data)
        if result.get("error"):
            return jsonify(result), 404
        return jsonify(result)
    except Exception as e:
        return _handle(e)


@api.route("/rents", methods=["GET"])
def rents_list():
    try:
        return jsonify({"rents": models.list_rents_for_payment()})
    except Exception as e:
        return _handle(e)


@api.route("/payment", methods=["POST"])
def payment_api():
    try:
        return jsonify(models.add_payment(request.json))
    except Exception as e:
        return _handle(e)


# --- Customers ---
@api.route("/customers", methods=["GET"])
def get_customers_api():
    try:
        return jsonify({"customers": models.get_customers()})
    except Exception as e:
        return _handle(e)


@api.route("/customers", methods=["POST"])
def add_customer_api():
    try:
        return jsonify(models.add_customer(request.json))
    except Exception as e:
        return _handle(e)


@api.route("/customers/<int:rs_number>", methods=["PUT"])
def update_customer_api(rs_number):
    try:
        data = request.json or {}
        data["rs_number"] = rs_number
        return jsonify(models.update_customer(data))
    except Exception as e:
        return _handle(e)


@api.route("/customers/<int:rs_number>", methods=["DELETE"])
def delete_customer_api(rs_number):
    try:
        return jsonify(models.delete_customer(rs_number))
    except Exception as e:
        return _handle(e)


# --- Employees ---
@api.route("/employees", methods=["GET"])
def get_employees_api():
    try:
        return jsonify({"employees": models.get_employees()})
    except Exception as e:
        return _handle(e)


@api.route("/employees", methods=["POST"])
def add_employee_api():
    try:
        return jsonify(models.add_employee(request.json))
    except Exception as e:
        return _handle(e)


@api.route("/employees/<int:rs_number>", methods=["PUT"])
def update_employee_api(rs_number):
    try:
        data = request.json or {}
        data["rs_number"] = rs_number
        return jsonify(models.update_employee(data))
    except Exception as e:
        return _handle(e)


@api.route("/employees/<int:rs_number>", methods=["DELETE"])
def delete_employee_api(rs_number):
    try:
        return jsonify(models.delete_employee(rs_number))
    except Exception as e:
        return _handle(e)


# --- Hotel chains ---
@api.route("/hotel-groups", methods=["GET"])
def get_groups_api():
    try:
        return jsonify({"groups": models.get_hotel_groups_admin()})
    except Exception as e:
        return _handle(e)


@api.route("/hotel-groups", methods=["POST"])
def add_group_api():
    try:
        return jsonify(models.add_hotel_group(request.json))
    except Exception as e:
        return _handle(e)


@api.route("/hotel-groups/<int:gid>", methods=["PUT"])
def update_group_api(gid):
    try:
        data = request.json or {}
        data["hotel_group_id"] = gid
        return jsonify(models.update_hotel_group(data))
    except Exception as e:
        return _handle(e)


@api.route("/hotel-groups/<int:gid>", methods=["DELETE"])
def delete_group_api(gid):
    try:
        return jsonify(models.delete_hotel_group(gid))
    except Exception as e:
        return _handle(e)


# --- Hotels ---
@api.route("/hotels", methods=["GET"])
def get_hotels_api():
    try:
        return jsonify({"hotels": models.get_hotels()})
    except Exception as e:
        return _handle(e)


@api.route("/hotels", methods=["POST"])
def add_hotel_api():
    try:
        return jsonify(models.add_hotel(request.json))
    except Exception as e:
        return _handle(e)


@api.route("/hotels/<int:hid>", methods=["PUT"])
def update_hotel_api(hid):
    try:
        data = request.json or {}
        data["hotel_id"] = hid
        return jsonify(models.update_hotel(data))
    except Exception as e:
        return _handle(e)


@api.route("/hotels/<int:hid>", methods=["DELETE"])
def delete_hotel_api(hid):
    try:
        return jsonify(models.delete_hotel(hid))
    except Exception as e:
        return _handle(e)


# --- Rooms ---
@api.route("/rooms", methods=["GET"])
def get_rooms_api():
    try:
        return jsonify({"rooms": models.get_rooms()})
    except Exception as e:
        return _handle(e)


@api.route("/rooms", methods=["POST"])
def add_room_api():
    try:
        return jsonify(models.add_room(request.json))
    except Exception as e:
        return _handle(e)


@api.route("/rooms/<int:hid>/<int:rid>", methods=["PUT"])
def update_room_api(hid, rid):
    try:
        data = request.json or {}
        data["hotel_id"] = hid
        data["room_id"] = rid
        return jsonify(models.update_room(data))
    except Exception as e:
        return _handle(e)


@api.route("/rooms/<int:hid>/<int:rid>", methods=["DELETE"])
def delete_room_api(hid, rid):
    try:
        return jsonify(models.delete_room(rid, hid))
    except Exception as e:
        return _handle(e)


@api.route("/update-room-status", methods=["PUT"])
def update_room_status_api():
    try:
        return jsonify(models.update_room_status(request.json))
    except Exception as e:
        return _handle(e)
