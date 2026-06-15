# ClassKids - Sistema de Seguimiento Académico y Control Escolar 🚀📚

## 📝 Descripción del Proyecto

**ClassKids** es una solución tecnológica diseñada para optimizar la gestión académica, el control de asistencia y el seguimiento del rendimiento estudiantil en instituciones de educación infantil y primaria.

El sistema permite centralizar la información escolar, facilitar la gestión administrativa y apoyar la toma de decisiones mediante alertas automáticas que ayudan a identificar situaciones que requieren seguimiento oportuno.

Este proyecto fue desarrollado como parte del proceso formativo del programa **Análisis y Desarrollo de Software (ADSO)** del **Servicio Nacional de Aprendizaje (SENA)**.

---

## 📐 Marco Metodológico

Para el desarrollo de ClassKids se aplicaron metodologías ágiles y prácticas modernas de gestión de proyectos:

* **Marco de trabajo:** Scrum para la organización del proyecto en Sprints y entregas incrementales.
* **Gestión de requisitos:** Uso de Historias de Usuario (User Stories) para definir funcionalidades desde la perspectiva de los usuarios.
* **Priorización:** Aplicación de la metodología MoSCoW para identificar y desarrollar las funcionalidades esenciales del Producto Mínimo Viable (MVP).

---

## 🛠️ Tecnologías Utilizadas

### Frontend

* React
* TypeScript
* Vite
* Tailwind CSS
* shadcn/ui

### Backend

* FastAPI (Python)

### Base de Datos

* Supabase (PostgreSQL)
* Triggers
* Políticas de Seguridad (RLS)

---

## 📂 Estructura del Proyecto

```text
ClassKids/
├── public/                 # Recursos estáticos
├── src/                    # Código fuente del Frontend
│   ├── components/         # Componentes reutilizables
│   ├── contexts/           # Contextos globales de la aplicación
│   ├── integrations/       # Configuración y cliente de Supabase
│   ├── pages/              # Vistas principales
│   └── services/           # Servicios y llamadas a APIs
├── supabase/               # Configuración de base de datos
├── main.py                 # Backend FastAPI
├── package.json
└── README.md
```

---

## 💻 Instalación y Ejecución Local

### Prerrequisitos

Asegúrate de tener instalado:

* Node.js y npm
* Python 3.10 o superior
* Git

---

### 1️⃣ Ejecutar el Backend

Instala las dependencias necesarias:

```bash
pip install fastapi uvicorn pydantic[email] supabase
```

Inicia el servidor:

```bash
py -m uvicorn main:app --reload
```

Accede a la documentación interactiva:

```text
http://127.0.0.1:8000/docs
```

---

### 2️⃣ Ejecutar el Frontend

Instala las dependencias:

```bash
npm install
```

Inicia el entorno de desarrollo:

```bash
npm run dev
```

Abre la aplicación en:

```text
http://localhost:5173
```

---

## ✨ Funcionalidades Principales

* Gestión de estudiantes.
* Control de asistencia.
* Registro y seguimiento académico.
* Administración de usuarios.
* Alertas automáticas.
* Consulta de información académica.
* Gestión centralizada de datos escolares.

---

## 👥 Equipo de Desarrollo

Proyecto desarrollado por:

* Faloon Johanna Ortiz
* Alejandra Guio
* Yan Lanos

**Programa:** Análisis y Desarrollo de Software (ADSO)
**Institución:** Servicio Nacional de Aprendizaje (SENA)

---

## 📄 Licencia

Este proyecto fue desarrollado con fines académicos como parte del proceso de formación ADSO del SENA.
