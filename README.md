# 🎓 Superlatives Journey - Aprende Inglés Interactivamente

Una aplicación web educativa interactiva para aprender adjetivos superlativos en inglés a través de 3 niveles progresivos con ejercicios estilo Duolingo.

## 📋 Características

### Diseño Visual
- **Tema minimalista negro** con colores modernos
- Fondo principal: `#0a0a0a`
- Acentos en azul eléctrico (`#4a9eff`) y cian (`#00d4ff`)
- Animaciones suaves y transiciones fluidas
- **100% Responsive** - Mobile-first design

### Estructura Pedagógica

#### 🟢 Nivel 1 - Básico
- Introducción a los superlativos
- Reglas para adjetivos cortos (1-2 sílabas)
- Casos especiales: terminaciones en -e, -y, CVC
- 10 ejercicios prácticos
- Evaluación de 20 preguntas

#### 🟡 Nivel 2 - Intermedio
- Superlativos con adjetivos largos (3+ sílabas)
- Uso de "the most"
- Casos especiales de 2 sílabas
- Preposiciones: IN vs OF
- 10 ejercicios prácticos
- Evaluación de 20 preguntas

#### 🔴 Nivel 3 - Avanzado
- Superlativos irregulares (good, bad, far, etc.)
- Modificadores enfáticos (by far, easily, one of the)
- Estructuras complejas con present perfect
- Errores comunes y cómo evitarlos
- 10 ejercicios prácticos
- Evaluación de 20 preguntas

### Sistema de Progresión

```
Pantalla Principal → Nivel 1 (Teoría) → Ejercicios N1 → Evaluación N1 (≥10/20) →
Nivel 2 (Teoría) → Ejercicios N2 → Evaluación N2 (≥10/20) →
Nivel 3 (Teoría) → Ejercicios N3 → Evaluación N3 (≥10/20) →
¡Felicitaciones!
```

### Características Interactivas

✅ **Ejercicios Variados:**
- Opción múltiple (4 opciones)
- Completar espacios (fill-in-the-blank)
- Feedback inmediato con explicaciones
- Contador de progreso en tiempo real

✅ **Sistema de Evaluación:**
- 20 preguntas por nivel
- Umbral de aprobación: 10/20 (50%)
- Revisión detallada de errores
- Opción de reintentar

✅ **Gestión de Progreso:**
- Guardado automático en localStorage
- Barra de progreso visual
- Estadísticas por nivel
- Posibilidad de reiniciar

## 🚀 Cómo Usar

### Instalación

1. **Clonar o descargar** los archivos en una carpeta
2. **Abrir** `index.html` en cualquier navegador moderno
3. ¡Listo para empezar a aprender!

### Requisitos

- Navegador web moderno (Chrome, Firefox, Safari, Edge)
- JavaScript habilitado
- No requiere conexión a internet (funciona offline)
- No requiere instalación de dependencias

### Estructura de Archivos

```
📁 INGLES - Superlatives adjetives/
├── 📄 index.html       # Estructura principal
├── 📄 styles.css       # Estilos y diseño
├── 📄 app.js          # Lógica de la aplicación
└── 📄 README.md       # Documentación
```

## 🎮 Navegación

### Controles Principales

- **Comenzar Aprendizaje**: Inicia desde el Nivel 1
- **Siguiente/Anterior**: Navega entre preguntas de ejercicios/evaluaciones
- **Verificar**: Valida respuestas de tipo fill-in-the-blank
- **Finalizar Evaluación**: Completa la evaluación y muestra resultados
- **Continuar al Nivel X**: Avanza al siguiente nivel (si aprobaste)
- **Reintentar**: Vuelve a intentar la evaluación
- **Reiniciar Curso**: Borra todo el progreso

### Atajos de Teclado

- **Enter**: Enviar respuesta en campos de texto

## 📊 Sistema de Puntuación

- **Ejercicios**: 10 preguntas por nivel (práctica, sin puntuación oficial)
- **Evaluaciones**: 20 preguntas por nivel
  - 1 punto por respuesta correcta
  - Máximo: 60 puntos totales (20 × 3 niveles)
  - Mínimo para aprobar: 10/20 por nivel (50%)

## 🎨 Personalización

### Colores (en `styles.css`)

```css
:root {
    --bg-primary: #0a0a0a;        /* Fondo principal */
    --accent-primary: #4a9eff;     /* Azul eléctrico */
    --accent-secondary: #00d4ff;   /* Cian */
    --success: #4CAF50;            /* Verde éxito */
    --error: #f44336;              /* Rojo error */
}
```

### Contenido Educativo

Los ejercicios y evaluaciones se encuentran en `app.js`:

- `exercisesData`: Objeto con 10 ejercicios por nivel
- `evaluationData`: Objeto con 20 preguntas por nivel

## 🧪 Tecnologías Utilizadas

- **HTML5** - Estructura semántica y accesible
- **CSS3** - Diseño responsive con CSS Grid y Flexbox
- **JavaScript Vanilla** - Sin frameworks externos
- **LocalStorage API** - Persistencia de progreso
- **CSS Animations** - Transiciones suaves

## ♿ Accesibilidad

- Cumple con WCAG 2.1 nivel AA
- Navegación por teclado completa
- Etiquetas ARIA apropiadas
- Indicadores de focus visibles
- Contraste de colores optimizado

## 📱 Responsive Design

### Breakpoints:
- **Mobile**: < 480px
- **Tablet**: 481px - 768px
- **Desktop**: > 768px

Optimizado para:
- ✅ Smartphones (iOS/Android)
- ✅ Tablets
- ✅ Laptops
- ✅ Monitores de escritorio

## 🐛 Solución de Problemas

### El progreso no se guarda
- Verifica que las cookies/localStorage estén habilitadas en tu navegador
- Algunos navegadores en modo incógnito no permiten localStorage

### Los estilos no se cargan
- Asegúrate de que `styles.css` esté en la misma carpeta que `index.html`
- Verifica que no haya errores en la consola del navegador (F12)

### JavaScript no funciona
- Abre la consola del navegador (F12) y busca errores
- Verifica que `app.js` esté en la misma carpeta
- Asegúrate de que JavaScript esté habilitado

## 📈 Roadmap Futuro (Ideas)

- [ ] Sistema de autenticación y perfiles de usuario
- [ ] Más niveles con contenido avanzado
- [ ] Ejercicios de arrastrar y soltar
- [ ] Modo de práctica infinita
- [ ] Estadísticas detalladas y gráficos
- [ ] Exportar progreso en PDF
- [ ] Modo multiidioma (español/inglés UI)
- [ ] Sonidos y efectos de audio
- [ ] Modo oscuro/claro toggle

## 👨‍💻 Desarrollo

### Para modificar contenido:

1. **Agregar ejercicios**: Edita `exercisesData` en `app.js`
2. **Agregar evaluaciones**: Edita `evaluationData` en `app.js`
3. **Modificar teoría**: Edita las secciones `theory1`, `theory2`, `theory3` en `index.html`
4. **Cambiar estilos**: Edita variables en `:root` en `styles.css`

### Estructura de un ejercicio:

```javascript
{
    type: 'multiple-choice',  // o 'fill-blank'
    question: 'Texto de la pregunta',
    options: ['Opción 1', 'Opción 2', 'Opción 3', 'Opción 4'],
    correct: 0,  // Índice de la respuesta correcta
    explanation: 'Explicación de por qué es correcta'
}
```

## 📄 Licencia

Este proyecto es de código abierto y está disponible bajo una licencia educativa.
Libre de usar con fines educativos y personales.

## 🙏 Créditos

Desarrollado como herramienta educativa para el aprendizaje de inglés.

---

**¿Preguntas o sugerencias?** Abre un issue o contribuye al proyecto.

**¡Feliz aprendizaje! 🚀📚**
