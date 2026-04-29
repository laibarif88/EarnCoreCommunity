import bcrypt

password = "12345"
hashed_password = bcrypt.hashpw(password.encode(), bcrypt.gensalt()).decode()
print(hashed_password)
# Insert into database with hashed_password
# INSERT INTO real_users (full_name, email, password, role) VALUES ('Admin', 'admin@gmail.com', hashed_password, 'admin');
