from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from supabase import create_client, Client

app = FastAPI(
    title="ClassKids API - Producción",
    description="Backend Profesional con CRUD completo para la gestión escolar"
)

# Evitar bloqueos de conexión con el Frontend (React)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Credenciales de tu proyecto
SUPABASE_URL = "https://xcfaxqaakvpnibuzisqx.supabase.co"
SUPABASE_KEY = "sb_publishable_dqNTbRuqc7J48B3PhNaxzQ_VLSwfBDv"
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)


# =================================================================
# 📋 MOLDES DE VALIDACIÓN (Pydantic para los CRUDs)
# =================================================================

class GrupoBase(BaseModel):
    nombre: str
    grado: str
    turno: str
    color: Optional[str] = "hsl(var(--primary))"

class EstudianteBase(BaseModel):
    nombre: str
    apellido: str
    grupo_id: str  # ID del grupo al que pertenece
    asistencia: Optional[float] = 100.0
    estado: Optional[str] = "activo"
    tendencia: Optional[str] = "stable"

class MateriaBase(BaseModel):
    nombre: str
    user_id: Optional[str] = "00000000-0000-0000-0000-000000000000"


@app.get("/", tags=["Inicio"])
def inicio():
    return {
        "proyecto": "ClassKids",
        "estado": "API Full-CRUD en Producción",
        "aprendiz": "Faloon Johanna Ortiz",
        "programa": "ADSO - SENA"
    }

# =================================================================
# 🏢 1. CRUD DE GRUPOS
# =================================================================

@app.get("/grupos", tags=["CRUD Grupos"])
def obtener_grupos():
    return supabase.table("grupos").select("*").execute().data

@app.post("/grupos", tags=["CRUD Grupos"])
def crear_grupo(grupo: GrupoBase):
    try:
        respuesta = supabase.table("grupos").insert(grupo.dict()).execute()
        return {"mensaje": "Grupo creado con éxito", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/grupos/{grupo_id}", tags=["CRUD Grupos"])
def actualizar_grupo(grupo_id: str, grupo: GrupoBase):
    try:
        respuesta = supabase.table("grupos").update(grupo.dict()).eq("id", grupo_id).execute()
        return {"mensaje": "Grupo actualizado", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/grupos/{grupo_id}", tags=["CRUD Grupos"])
def eliminar_grupo(grupo_id: str):
    try:
        respuesta = supabase.table("grupos").delete().eq("id", grupo_id).execute()
        return {"mensaje": "Grupo eliminado", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# =================================================================
# 👨‍🎓 2. CRUD DE ESTUDIANTES
# =================================================================

@app.get("/estudiantes", tags=["CRUD Estudiantes"])
def obtener_estudiantes():
    return supabase.table("estudiantes").select("*").execute().data

@app.post("/estudiantes", tags=["CRUD Estudiantes"])
def crear_estudiante(estudiante: EstudianteBase):
    try:
        respuesta = supabase.table("estudiantes").insert(estudiante.dict()).execute()
        return {"mensaje": "Estudiante creado", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/estudiantes/{estudiante_id}", tags=["CRUD Estudiantes"])
def actualizar_estudiante(estudiante_id: str, estudiante: EstudianteBase):
    try:
        respuesta = supabase.table("estudiantes").update(estudiante.dict()).eq("id", estudiante_id).execute()
        return {"mensaje": "Estudiante actualizado", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/estudiantes/{estudiante_id}", tags=["CRUD Estudiantes"])
def eliminar_estudiante(estudiante_id: str):
    try:
        respuesta = supabase.table("estudiantes").delete().eq("id", estudiante_id).execute()
        return {"mensaje": "Estudiante eliminado", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# =================================================================
# 📚 3. CRUD DE MATERIAS
# =================================================================

@app.get("/materias", tags=["CRUD Materias"])
def obtener_materias():
    return supabase.table("materias").select("*").execute().data

@app.post("/materias", tags=["CRUD Materias"])
def crear_materia(materia: MateriaBase):
    try:
        respuesta = supabase.table("materias").insert(materia.dict()).execute()
        return {"mensaje": "Materia creada con éxito", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.put("/materias/{materia_id}", tags=["CRUD Materias"])
def actualizar_materia(materia_id: str, materia: MateriaBase):
    try:
        respuesta = supabase.table("materias").update(materia.dict()).eq("id", materia_id).execute()
        return {"mensaje": "Materia actualizada", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.delete("/materias/{materia_id}", tags=["CRUD Materias"])
def eliminar_materia(materia_id: str):
    try:
        respuesta = supabase.table("materias").delete().eq("id", materia_id).execute()
        return {"mensaje": "Materia eliminada", "datos": respuesta.data}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))


# =================================================================
# 📋 TABLAS ADICIONALES (Consultas activas de soporte)
# =================================================================

@app.get("/calificaciones", tags=["Consultas de Soporte"])
def obtener_calificaciones():
    return supabase.table("calificaciones").select("*").execute().data

@app.get("/alertas", tags=["Consultas de Soporte"])
def obtener_alertas():
    return supabase.table("alertas").select("*").execute().data

@app.get("/observaciones", tags=["Consultas de Soporte"])
def obtener_observaciones():
    return supabase.table("observaciones").select("*").execute().data