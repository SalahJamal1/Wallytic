import os
from dotenv import load_dotenv
from sqlalchemy import create_engine,text
from sqlalchemy.orm import sessionmaker
from sqlalchemy.ext.declarative import declarative_base
load_dotenv()



DATABASE_URL=os.getenv("DATABASE_URL","mysql+pymysql://wallet:walletpassword@localhost:3306/wallet")
SERVER_URL =os.getenv("SERVER_URL", "mysql+pymysql://root:2025@localhost:3306/")

server_engine=create_engine(SERVER_URL)

with server_engine.begin() as conn:
    conn.execute(text("CREATE DATABASE IF NOT EXISTS wallet"))

server_engine.dispose()

engine=create_engine(DATABASE_URL)



SessionLocal=sessionmaker(bind=engine,autoflush=False,autocommit=False)

Base=declarative_base()