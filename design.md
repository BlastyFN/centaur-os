# CentaurOS — Design System v1.0

Habit tracker y project manager conectado con arquetipos.
MX/LATAM · Tema claro · Junio 2026

---

## Filosofía visual

CentaurOS vive en la intersección de lo sistemático y lo simbólico. La interfaz debe sentirse como una herramienta de precisión con alma — no una app SaaS genérica, no un diario estético.

**Principios:**
- El fondo neutro con matiz lavanda ancla la experiencia sin competir con el morado
- El morado frío es el protagonista del sistema
- Los acentos cálidos son escasos y siempre significativos
- Sin gradientes, sin sombras decorativas, sin ruido visual
- Los arquetipos tienen voz visual propia y diferenciada del resto de la UI

---

## Color

### Lógica de la paleta

El sistema usa un fondo neutro con matiz lavanda suave como base global, superficies blancas para contenido, y morado como único color estructural. Los acentos cálidos (coral, amber) se reservan exclusivamente para estados de energía o urgencia — nunca como decoración.

La jerarquía de color sigue la luminosidad del ramp: tonos 50–200 para fondos y estados suaves, 400–600 para elementos interactivos y progreso, 800–900 para texto y énfasis fuerte.

### Paleta

**Base**

| Token | Hex |
|---|---|
| `--color-bg-page` | `#F2F0F5` |
| `--color-bg-surface` | `#FFFFFF` |
| `--color-border-neutral` | `#D9D5E0` |
| `--color-text-primary` | `#26215C` |
| `--color-text-muted` | `#888780` |

**Purple — color dominante**

| Token | Hex |
|---|---|
| `--color-purple-50` | `#EEEDFE` |
| `--color-purple-100` | `#CECBF6` |
| `--color-purple-200` | `#AFA9EC` |
| `--color-purple-400` | `#7F77DD` |
| `--color-purple-600` | `#534AB7` |
| `--color-purple-800` | `#3C3489` |
| `--color-purple-900` | `#26215C` |

**Coral — urgencia**

| Token | Hex |
|---|---|
| `--color-coral-50` | `#FAECE7` |
| `--color-coral-400` | `#D85A30` |
| `--color-coral-600` | `#993C1D` |
| `--color-coral-800` | `#712B13` |

**Amber — energía**

| Token | Hex |
|---|---|
| `--color-amber-50` | `#FAEEDA` |
| `--color-amber-100` | `#FAC775` |
| `--color-amber-400` | `#BA7517` |
| `--color-amber-800` | `#633806` |

### Reglas de uso

- El color debe codificar significado, no secuencia ni decoración
- Nunca más de 3 ramps activos en una misma vista
- El texto sobre un fondo de color siempre usa un stop del mismo ramp — nunca negro puro ni gris genérico
- Coral y amber no se usan juntos en el mismo componente
- El verde no pertenece a este sistema

---

## Tipografía

### Familias

| Rol | Familia |
|---|---|
| Display y títulos | Fraunces |
| Cuerpo e interfaz | DM Sans |

Fraunces es una variable font con eje óptico — se adapta expresivamente según el tamaño. Su cursiva es el marcador visual de los arquetipos. DM Sans es neutral sin ser genérica y aguanta bien en densidades altas de información.

### Escala

| Nivel | Familia | Tamaño | Peso |
|---|---|---|---|
| Display | Fraunces | 36px | 300 |
| H1 | Fraunces | 28px | 400 |
| H2 | Fraunces | 22px | 400 |
| H3 | Fraunces | 18px | 400 |
| Arquetipo | Fraunces italic | 16–18px | 300 |
| Cuerpo | DM Sans | 15px | 400 |
| Label | DM Sans | 13px | 400 |
| Etiqueta | DM Sans | 12px | 500 |
| Micro | DM Sans | 11px | 400 |

### Reglas de uso

- Fraunces siempre para títulos de sección y niveles jerárquicos altos
- Fraunces italic exclusivamente para arquetipos — es su firma visual
- DM Sans para todo lo funcional: labels, valores, metadatos, navegación
- Peso máximo en DM Sans: 500
- Interlineado cuerpo: 1.6 · Interlineado títulos: 1.1–1.2

---

## Espaciado

Sistema de base 4px. Todos los valores de espaciado son múltiplos de esta unidad.

| Token | Valor |
|---|---|
| `--space-1` | 4px |
| `--space-2` | 8px |
| `--space-3` | 12px |
| `--space-4` | 16px |
| `--space-5` | 20px |
| `--space-6` | 24px |
| `--space-8` | 32px |
| `--space-12` | 48px |

El espaciado vertical define jerarquía. Elementos del mismo nivel comparten el mismo gap. Un salto de espacio equivale a un salto de jerarquía.

---

## Bordes y elevación

| Token | Valor |
|---|---|
| `--radius-sm` | 4px |
| `--radius-md` | 8px |
| `--radius-lg` | 12px |
| `--radius-full` | 9999px |
| `--border-default` | `0.5px solid #D9D5E0` |
| `--border-active` | `0.5px solid #CECBF6` |
| `--border-featured` | `2px solid #534AB7` |

La elevación se comunica únicamente mediante contraste de color entre el fondo de página (`#F2F0F5`) y las superficies blancas (`#FFFFFF`). No se usan sombras decorativas en ningún componente.

---

## Variables CSS

```css
:root {
  /* Fondos */
  --color-bg-page:        #F2F0F5;
  --color-bg-surface:     #FFFFFF;
  --color-border-neutral: #D9D5E0;

  /* Texto */
  --color-text-primary: #26215C;
  --color-text-muted:   #888780;

  /* Purple */
  --color-purple-50:  #EEEDFE;
  --color-purple-100: #CECBF6;
  --color-purple-200: #AFA9EC;
  --color-purple-400: #7F77DD;
  --color-purple-600: #534AB7;
  --color-purple-800: #3C3489;
  --color-purple-900: #26215C;

  /* Coral */
  --color-coral-50:  #FAECE7;
  --color-coral-400: #D85A30;
  --color-coral-600: #993C1D;
  --color-coral-800: #712B13;

  /* Amber */
  --color-amber-50:  #FAEEDA;
  --color-amber-100: #FAC775;
  --color-amber-400: #BA7517;
  --color-amber-800: #633806;

  /* Tipografía */
  --font-display: 'Fraunces', serif;
  --font-body:    'DM Sans', sans-serif;

  /* Espaciado */
  --space-1: 4px;   --space-2: 8px;
  --space-3: 12px;  --space-4: 16px;
  --space-5: 20px;  --space-6: 24px;
  --space-8: 32px;  --space-12: 48px;

  /* Radios */
  --radius-sm:   4px;
  --radius-md:   8px;
  --radius-lg:   12px;
  --radius-full: 9999px;
}
```

---

*CentaurOS Design System — v1.0 · Eduardo · junio 2026*