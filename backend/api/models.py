# models.py
import sqlite3
from api.db import get_db_connection, rows_to_dicts


def _row_one(cur):
    row = cur.fetchone()
    return dict(row) if row else None


# --- Search & reference ---


def get_available_rooms(criteria):
    """Filter rooms by capacity, area, optional chain/category/price/total_rooms; dates use overlap logic."""
    capacity = int(criteria.get("capacity") or 1)
    if capacity < 1:
        capacity = 1

    conditions = ["HR.Capacity >= ?"]
    params = [capacity]

    address = (criteria.get("address") or "").strip()
    if address:
        conditions.append("H.Address LIKE ?")
        params.append(f"%{address}%")

    hg = criteria.get("hotel_group_id")
    if hg is not None and str(hg).strip() != "":
        try:
            conditions.append("H.Hotel_Group_ID = ?")
            params.append(int(hg))
        except (TypeError, ValueError):
            pass

    cat = (criteria.get("category") or "").strip()
    if cat:
        conditions.append("H.Category = ?")
        params.append(cat)

    hid = criteria.get("hotel_id")
    if hid is not None and str(hid).strip() != "":
        try:
            conditions.append("H.Hotel_ID = ?")
            params.append(int(hid))
        except (TypeError, ValueError):
            pass

    for key, col, cast in (
        ("min_price", "HR.Price >= ?", float),
        ("max_price", "HR.Price <= ?", float),
        ("min_total_rooms", "H.Total_Rooms >= ?", int),
        ("max_total_rooms", "H.Total_Rooms <= ?", int),
    ):
        val = criteria.get(key)
        if val is not None and str(val).strip() != "":
            try:
                conditions.append(col)
                params.append(cast(val))
            except (TypeError, ValueError):
                pass

    start_d = (criteria.get("start_date") or "").strip()
    end_d = (criteria.get("end_date") or "").strip()
    if start_d and end_d:
        overlap_res = """
        NOT EXISTS (
            SELECT 1 FROM Reserved R
            WHERE R.Room_ID = HR.Room_ID AND R.Hotel_ID = HR.Hotel_ID
              AND date(R.Start_Date) <= date(?) AND date(R.Finish_Date) >= date(?)
        )
        """
        overlap_rent = """
        NOT EXISTS (
            SELECT 1 FROM Rents Rn
            WHERE Rn.Room_ID = HR.Room_ID AND Rn.Hotel_ID = HR.Hotel_ID
              AND date(Rn.Start_Date) <= date(?) AND date(Rn.Finish_Date) >= date(?)
        )
        """
        conditions.append(overlap_res)
        params.extend([end_d, start_d])
        conditions.append(overlap_rent)
        params.extend([end_d, start_d])
    else:
        conditions.append("HR.Availability_Status = 'Available'")

    where_sql = " AND ".join(conditions)
    query = f"""
    SELECT H.Hotel_ID, H.Name AS Hotel_Name, HR.Room_ID, HR.Price, HR.Capacity, HR.View,
           HR.Expandable, HR.Repairs_Need, HR.Amenities, HR.Availability_Status,
           HG.Name AS Chain_Name, HG.Hotel_Group_ID, H.Category, H.Total_Rooms,
           H.Address AS Hotel_Address
    FROM Hotel H
    JOIN Hotel_Group HG ON H.Hotel_Group_ID = HG.Hotel_Group_ID
    JOIN Hotel_Room HR ON H.Hotel_ID = HR.Hotel_ID
    WHERE {where_sql}
    ORDER BY HR.Price ASC, H.Name, HR.Room_ID
    """

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(query, params)
    rooms = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rooms


def get_hotel_chains():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT Hotel_Group_ID, Name, Number_of_Hotels, Phone_Number, Email_Address, Address FROM Hotel_Group ORDER BY Name"
    )
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


def get_hotel_categories():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT DISTINCT Category FROM Hotel WHERE Category IS NOT NULL AND TRIM(Category) != '' ORDER BY Category"
    )
    rows = [r[0] for r in cur.fetchall()]
    cur.close()
    conn.close()
    return rows


def get_employees_simple():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT RS_Number, First_Name, Last_Name, Social_Security_Number, Address FROM Employee ORDER BY Last_Name"
    )
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


def get_view_available_rooms_per_area():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("SELECT * FROM Available_Rooms_Per_Area ORDER BY Address")
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


def get_view_room_capacity_aggregate():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT v.Hotel_ID, v.Total_Capacity, h.Name AS Hotel_Name
        FROM Room_Capacity_Aggregate v
        JOIN Hotel h ON h.Hotel_ID = v.Hotel_ID
        ORDER BY h.Name
        """
    )
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


# --- Book / rent / check-in / payment ---


def book_room(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    paid = 1 if data.get("paid") else 0
    query = """
    INSERT INTO Reserved (Customer_RS_Number, Room_ID, Hotel_ID, Start_Date, Finish_Date, Paid)
    VALUES (?, ?, ?, ?, ?, ?)
    """
    cursor.execute(
        query,
        (
            data["customer_id"],
            data["room_id"],
            data["hotel_id"],
            data["start_date"],
            data["end_date"],
            paid,
        ),
    )
    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "Room booked successfully!"}


def rent_room(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    query = """
    INSERT INTO Rents (Customer_RS_Number, Employee_RS_Number, Room_ID, Hotel_ID, Start_Date, Finish_Date)
    VALUES (?, ?, ?, ?, ?, ?)
    """
    cursor.execute(
        query,
        (
            data["customer_id"],
            data["employee_id"],
            data["room_id"],
            data["hotel_id"],
            data["start_date"],
            data["end_date"],
        ),
    )
    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "Room rented successfully!"}


def list_reservations():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT R.Customer_RS_Number, R.Room_ID, R.Hotel_ID, R.Start_Date, R.Finish_Date, R.Paid,
               C.First_Name, C.Last_Name, H.Name AS Hotel_Name
        FROM Reserved R
        JOIN Customer C ON R.Customer_RS_Number = C.RS_Number
        JOIN Hotel H ON R.Hotel_ID = H.Hotel_ID
        ORDER BY R.Start_Date, H.Name
        """
    )
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


def checkin_reservation(data):
    """Archive Reserved row, insert Rents, delete Reserved (employee converts booking to rental)."""
    c_rs = data["customer_id"]
    r_id = data["room_id"]
    h_id = data["hotel_id"]
    start = data["start_date"]
    emp = data["employee_id"]

    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT Finish_Date, Paid FROM Reserved
        WHERE Customer_RS_Number=? AND Room_ID=? AND Hotel_ID=? AND Start_Date=?
        """,
        (c_rs, r_id, h_id, start),
    )
    row = cur.fetchone()
    if not row:
        cur.close()
        conn.close()
        return {"error": "No matching reservation found for check-in."}
    finish, paid = row["Finish_Date"], row["Paid"]
    cur.execute(
        """
        INSERT INTO Archive_Reserved (Customer_RS_Number, Room_ID, Hotel_ID, Start_Date, Finish_Date, Paid)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (c_rs, r_id, h_id, start, finish, paid),
    )
    cur.execute(
        """
        INSERT INTO Rents (Customer_RS_Number, Employee_RS_Number, Room_ID, Hotel_ID, Start_Date, Finish_Date)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (c_rs, emp, r_id, h_id, start, finish),
    )
    cur.execute(
        """
        DELETE FROM Reserved
        WHERE Customer_RS_Number=? AND Room_ID=? AND Hotel_ID=? AND Start_Date=?
        """,
        (c_rs, r_id, h_id, start),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Check-in complete. Booking converted to rental."}


def add_payment(data):
    """Record payment against an existing Rents row (composite FK)."""
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO Payment_Transaction (
            Payment_Amount, Payment_Method,
            Rents_Customer_RS, Rents_Employee_RS, Rents_Room_ID, Rents_Hotel_ID, Rents_Start_Date
        ) VALUES (?, ?, ?, ?, ?, ?, ?)
        """,
        (
            float(data["amount"]),
            data["payment_method"],
            int(data["rent_customer_id"]),
            int(data["rent_employee_id"]),
            int(data["rent_room_id"]),
            int(data["rent_hotel_id"]),
            data["rent_start_date"],
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Payment recorded."}


def list_rents_for_payment():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT Rn.Customer_RS_Number, Rn.Employee_RS_Number, Rn.Room_ID, Rn.Hotel_ID, Rn.Start_Date, Rn.Finish_Date,
               C.First_Name || ' ' || C.Last_Name AS Customer_Name,
               H.Name AS Hotel_Name
        FROM Rents Rn
        JOIN Customer C ON Rn.Customer_RS_Number = C.RS_Number
        JOIN Hotel H ON Rn.Hotel_ID = H.Hotel_ID
        ORDER BY Rn.Start_Date DESC
        LIMIT 200
        """
    )
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


# --- Customers ---


def get_customers():
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT * FROM Customer ORDER BY Last_Name, First_Name")
    customers = rows_to_dicts(cursor.fetchall())
    cursor.close()
    conn.close()
    return customers


def add_customer(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    uid = data.get("user_id")
    cursor.execute(
        """
        INSERT INTO Customer (RS_Number, First_Name, Last_Name, Identification_Number, ID_Type, First_Registration, Address, User_ID)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            data["rs_number"],
            data["first_name"],
            data["last_name"],
            data["identification_number"],
            data["id_type"],
            data["registration_date"],
            data["address"],
            uid if uid not in (None, "") else None,
        ),
    )
    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "Customer added successfully!"}


def update_customer(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    uid = data.get("user_id")
    cursor.execute(
        """
        UPDATE Customer SET First_Name=?, Last_Name=?, Identification_Number=?, ID_Type=?,
          First_Registration=?, Address=?, User_ID=?
        WHERE RS_Number=?
        """,
        (
            data["first_name"],
            data["last_name"],
            data["identification_number"],
            data["id_type"],
            data["registration_date"],
            data["address"],
            uid if uid not in (None, "") else None,
            data["rs_number"],
        ),
    )
    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "Customer updated."}


def delete_customer(rs_number):
    conn = get_db_connection()
    cursor = conn.cursor()
    cursor.execute("DELETE FROM Customer WHERE RS_Number=?", (rs_number,))
    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "Customer deleted."}


# --- Employees ---


def get_employees():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT RS_Number, First_Name, Last_Name, Social_Security_Number, Address, User_ID FROM Employee ORDER BY Last_Name"
    )
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


def add_employee(data):
    conn = get_db_connection()
    cur = conn.cursor()
    uid = data.get("user_id")
    cur.execute(
        """
        INSERT INTO Employee (RS_Number, First_Name, Last_Name, Social_Security_Number, Address, User_ID)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            data["rs_number"],
            data["first_name"],
            data["last_name"],
            data["social_security_number"],
            data["address"],
            uid if uid not in (None, "") else None,
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Employee added."}


def update_employee(data):
    conn = get_db_connection()
    cur = conn.cursor()
    uid = data.get("user_id")
    cur.execute(
        """
        UPDATE Employee SET First_Name=?, Last_Name=?, Social_Security_Number=?, Address=?, User_ID=?
        WHERE RS_Number=?
        """,
        (
            data["first_name"],
            data["last_name"],
            data["social_security_number"],
            data["address"],
            uid if uid not in (None, "") else None,
            data["rs_number"],
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Employee updated."}


def delete_employee(rs_number):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM Employee WHERE RS_Number=?", (rs_number,))
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Employee deleted."}


# --- Hotel chains ---


def get_hotel_groups_admin():
    return get_hotel_chains()


def add_hotel_group(data):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO Hotel_Group (Hotel_Group_ID, Name, Number_of_Hotels, Phone_Number, Email_Address, Address)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (
            data["hotel_group_id"],
            data["name"],
            data["number_of_hotels"],
            data.get("phone_number") or "",
            data.get("email_address") or "",
            data.get("address") or "",
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Hotel chain added."}


def update_hotel_group(data):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        UPDATE Hotel_Group SET Name=?, Number_of_Hotels=?, Phone_Number=?, Email_Address=?, Address=?
        WHERE Hotel_Group_ID=?
        """,
        (
            data["name"],
            data["number_of_hotels"],
            data.get("phone_number") or "",
            data.get("email_address") or "",
            data.get("address") or "",
            data["hotel_group_id"],
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Hotel chain updated."}


def delete_hotel_group(gid):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM Hotel_Group WHERE Hotel_Group_ID=?", (gid,))
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Hotel chain deleted."}


# --- Hotels ---


def get_hotels():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT H.*, G.Name AS Chain_Name
        FROM Hotel H
        JOIN Hotel_Group G ON H.Hotel_Group_ID = G.Hotel_Group_ID
        ORDER BY G.Name, H.Name
        """
    )
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


def add_hotel(data):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        INSERT INTO Hotel (Hotel_ID, Hotel_Group_ID, Name, Phone_Number, Email_Address, Stars, Address, Total_Rooms, Category, Manager_RS_Number)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            data["hotel_id"],
            data["hotel_group_id"],
            data["name"],
            data.get("phone_number") or "",
            data.get("email_address") or "",
            data["stars"],
            data["address"],
            data["total_rooms"],
            data["category"],
            data["manager_rs_number"],
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Hotel added."}


def update_hotel(data):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        UPDATE Hotel SET Hotel_Group_ID=?, Name=?, Phone_Number=?, Email_Address=?, Stars=?, Address=?, Total_Rooms=?, Category=?, Manager_RS_Number=?
        WHERE Hotel_ID=?
        """,
        (
            data["hotel_group_id"],
            data["name"],
            data.get("phone_number") or "",
            data.get("email_address") or "",
            data["stars"],
            data["address"],
            data["total_rooms"],
            data["category"],
            data["manager_rs_number"],
            data["hotel_id"],
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Hotel updated."}


def delete_hotel(hotel_id):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM Hotel WHERE Hotel_ID=?", (hotel_id,))
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Hotel deleted."}


# --- Rooms ---


def get_rooms():
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT HR.*, H.Name AS Hotel_Name
        FROM Hotel_Room HR
        JOIN Hotel H ON HR.Hotel_ID = H.Hotel_ID
        ORDER BY H.Name, HR.Room_ID
        """
    )
    rows = rows_to_dicts(cur.fetchall())
    cur.close()
    conn.close()
    return rows


def add_room(data):
    conn = get_db_connection()
    cur = conn.cursor()
    exp = 1 if data.get("expandable") else 0
    rep = 1 if data.get("repairs_need") else 0
    cur.execute(
        """
        INSERT INTO Hotel_Room (Room_ID, Hotel_ID, Price, Capacity, View, Expandable, Repairs_Need, Amenities, Availability_Status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        (
            data["room_id"],
            data["hotel_id"],
            float(data["price"]),
            int(data["capacity"]),
            data.get("view") or "",
            exp,
            rep,
            data.get("amenities") or "",
            data.get("availability_status") or "Available",
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Room added."}


def update_room(data):
    conn = get_db_connection()
    cur = conn.cursor()
    exp = 1 if data.get("expandable") else 0
    rep = 1 if data.get("repairs_need") else 0
    cur.execute(
        """
        UPDATE Hotel_Room SET Price=?, Capacity=?, View=?, Expandable=?, Repairs_Need=?, Amenities=?, Availability_Status=?
        WHERE Room_ID=? AND Hotel_ID=?
        """,
        (
            float(data["price"]),
            int(data["capacity"]),
            data.get("view") or "",
            exp,
            rep,
            data.get("amenities") or "",
            data.get("availability_status"),
            data["room_id"],
            data["hotel_id"],
        ),
    )
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Room updated."}


def delete_room(room_id, hotel_id):
    conn = get_db_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM Hotel_Room WHERE Room_ID=? AND Hotel_ID=?", (room_id, hotel_id))
    conn.commit()
    cur.close()
    conn.close()
    return {"message": "Room deleted."}


def update_room_status(data):
    conn = get_db_connection()
    cursor = conn.cursor()
    query = """
    UPDATE Hotel_Room
    SET Availability_Status = ?
    WHERE Room_ID = ? AND Hotel_ID = ?
    """
    cursor.execute(query, (data["status"], data["room_id"], data["hotel_id"]))
    conn.commit()
    cursor.close()
    conn.close()
    return {"message": "Room status updated successfully!"}
