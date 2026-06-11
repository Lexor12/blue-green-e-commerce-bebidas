import os
import psycopg2
from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.pool import NullPool
from supabase import create_client

load_dotenv()


engine =create_engine(os.environ["DATABASE_URL"],poolclass=NullPool)
supabase = create_client(os.environ["SUPABASE_URL"],os.environ["SUPABASE_KEY"])
#conn = psycopg2.connect(os.environ["DATABASE_URL"])
#conn.autocommit = True 