# ClassKids - Sistema de Seguimiento Académico y Control Escolar 🚀🍃

## 📝 Descripción del Proyecto

**ClassKids** es una solución tecnológica integral diseñada para optimizar la gestión académica, el control de asistencia y el seguimiento del rendimiento estudiantil en instituciones de educación infantil y primaria. El sistema actúa como un puente de comunicación y control para administradores y docentes, permitiendo centralizar la información escolar y tomar acciones preventivas a través de un módulo de alertas automáticas.

Este proyecto ha sido desarrollado como parte del proceso formativo en el programa tecnológico de **Análisis y Desarrollo de Software (ADSO)** en el SENA.

---

## 📐 Marco Metodológico

Para el ciclo de vida del desarrollo de ClassKids se aplicaron metodologías ágiles y marcos de trabajo modernos:

###Marco de Trabajo:** *Scrum** para la división del proyecto en Sprints y entregas funcionales.
* **Gestión de Requisitos:** Creación de **Historias de Usuario (User Stories)** para definir el comportamiento del sistema desde la perspectiva del docente.
* **Priorización:** Aplicación de la metodología **MoSCoW** para asegurar la entrega del Producto Mínimo Viable (MVP).

---

## 🛠️ Tecnologías Utilizadas

El sistema implementa una arquitectura conectada de forma directa y segura:

* **Frontend (Interfaz de Usuario):** React, TypeScript, Vite, Tailwind CSS y componentes de shadcn-ui.
* **Backend (Servidor API):** FastAPI (Python) para mapear y consultar las tablas de forma directa.
* **Base de Datos:** Supabase (PostgreSQL), con disparadores (triggers) y políticas de seguridad (RLS).

---

## 📂 Estructura del Repositorio

```text
├── 📁 supabase/            # Configuración de base de datos y políticas RLS
├── 📁 src/                 # Código fuente del Frontend (React + TypeScript)
│   ├── 📁 components/      # Componentes visuales (Tablas, Diálogos, Tarjetas)
│   ├── 📁 contexts/        # Contexto de autenticación global (AuthContext)
│   └── 📁 integrations/    # Conexión y cliente de Supabase
├── 📁 docs/                # Documentación técnica y archivos del proyecto
└── 📄 main.py              # Archivo principal del Backend (FastAPI) con las rutas listas
💻 Instrucciones de Ejecución Local
Prerrequisitos
Es necesario contar con:

Node.js & npm

Python 3.10 o superior

Paso 1: Encender el Backend (Python + FastAPI)
Abre la terminal en la carpeta raíz del proyecto e instala las librerías:

Bash


pip install fastapi uvicorn pydantic[email] supabase
Inicia el servidor de Python:

Bash


py -m uvicorn main:app --reload
Documentación: Revisa las rutas del sistema ingresando a: http://127.0.0.1:8000/docs

Paso 2: Encender el Frontend (React)
Abre una segunda pestaña en tu terminal (sin apagar la de Python) e instala los paquetes:

Bash


npm install
Inicia el entorno visual:

Bash


npm run dev
Ver la aplicación: Abre tu navegador en la dirección: http://localhost:5173

## Autores y Créditos
Proyecto desarrollado por:

Faloon Johanna Ortiz 
Alejandra Guio
Yan Lanos
- Aprendiz ADSO, Servicio Nacional de Aprendizaje (SENA)