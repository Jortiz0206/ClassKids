from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from supabase import create_client, Client

app = FastAPI(
    title="ClassKids API - ADSI 2026",
    description="Backend completo para la gestión y control académico de ClassKids"
)

# Configurar permisos para evitar bloqueos de conexión con React (CORS)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Tus credenciales reales del proyecto ClassKids
SUPABASE_URL = "https://xcfaxqaakvpnibuzisqx.supabase.co"
SUPABASE_KEY = "sb_publishable_dqNTbRuqc7J48B3PhNaxzQ_VLSwfBDv"

# Cliente de conexión a Supabase
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

@app.get("/", tags=["Inicio"])
def inicio():
    return {
        "proyecto": "ClassKids",
        "estado": "Servidor Backend conectado a Supabase con éxito",
        "mensaje": "¡Bienvenido a la API de ClassKids! Explora las rutas para gestionar grupos, materias, estudiantes y más."
        }
# ==================== RUTAS DE GRUPOS Y MATERIAS ====================

@app.get("/grupos", tags=["Gestión Académica"])
def obtener_grupos():
    respuesta = supabase.table("grupos").select("*").execute()
    return respuesta.data

@app.get("/materias", tags=["Gestión Académica"])
def obtener_materias():
    respuesta = supabase.table("materias").select("*").execute()
    return respuesta.data

@app.get("/asignaciones", tags=["Gestión Académica"])
def obtener_asignaciones():
    respuesta = supabase.table("asignaciones").select("*").execute()
    return respuesta.data


# ==================== RUTAS DE ESTUDIANTES ====================

@app.get("/estudiantes", tags=["Control de Estudiantes"])
def obtener_estudiantes():
    respuesta = supabase.table("estudiantes").select("*").execute()
    return respuesta.data

@app.get("/observaciones", tags=["Control de Estudiantes"])
def obtener_observaciones():
    respuesta = supabase.table("observaciones").select("*").execute()
    return respuesta.data


# ==================== RUTAS DE EVALUACIONES Y ALERTAS ====================

@app.get("/actividades", tags=["Evaluaciones y Alertas"])
def obtener_actividades():
    respuesta = supabase.table("actividades").select("*").execute()
    return respuesta.data

@app.get("/calificaciones", tags=["Evaluaciones y Alertas"])
def obtener_calificaciones():
    respuesta = supabase.table("calificaciones").select("*").execute()
    return respuesta.data

@app.get("/alertas", tags=["Evaluaciones y Alertas"])
def obtener_alertas():
    respuesta = supabase.table("alertas").select("*").execute()
    return respuesta.data


# ==================== RUTAS DE SEGURIDAD ====================

@app.get("/roles-usuarios", tags=["Seguridad"])
def obtener_roles():
    respuesta = supabase.table("user_roles").select("*").execute()
    return respuesta.data