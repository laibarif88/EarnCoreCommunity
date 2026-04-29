import mysql.connector
import pandas as pd

# Database connection details
DB_CONFIG = {
    "host": "62.72.50.1",    # e.g., "localhost"
    "user": "u616740426_bpp_chris",    # e.g., "root"
    "password": "Bpp_password_2024",
    "database": "u616740426_bpp_finalized"
}

# Load usernames from Excel
excel_file = "Book1.xlsx"  # Update path if needed
df = pd.read_excel(excel_file)
usernames = df.iloc[:, 0].tolist()  # Assuming usernames are in the first column

try:
    # Connect to MySQL
    conn = mysql.connector.connect(**DB_CONFIG)
    cursor = conn.cursor()

    # Fetch users with non-null email and phone_number, starting from user_id 3151
    cursor.execute("""
        SELECT user_id FROM users 
        WHERE email IS NOT NULL AND phone_number IS NOT NULL 
        AND user_id >= 3151 
        ORDER BY user_id ASC
    """)
    users = cursor.fetchall()

    if not users:
        print("No eligible users found with email and phone_number.")
    else:
        # Limit usernames to match user count
        usernames = usernames[:len(users)]

        # Update each user with a new username and set email & phone_number to NULL
        update_query = "UPDATE users SET username = %s, email = NULL, phone_number = NULL WHERE user_id = %s"
        updates = list(zip(usernames, [user[0] for user in users]))

        cursor.executemany(update_query, updates)
        conn.commit()

        print(f"Updated {len(updates)} users successfully.")

except mysql.connector.Error as err:
    print(f"Error: {err}")
finally:
    if conn.is_connected():
        cursor.close()
        conn.close()
