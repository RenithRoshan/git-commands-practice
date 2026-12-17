# Component Class Reference

## Container System
- `container` - Responsive centered container with custom breakpoints
  - **Mobile**: Full width with 1rem padding
  - **sm (576px)**: max-width 550px
  - **md (768px)**: max-width 720px
  - **lg (992px)**: max-width 960px
  - **xl (12000px)**: max-width 1170px
  - **2xl (1400px)**: max-width 1320px

## Cards
- `card-base` - Foundation for all card variants (usually not used directly)
- `card-grid` - Grid view cards with hover effects (lift + shadow)
- `card-list` - List view cards (static, no hover)
- `card-featured` - Featured/highlighted cards with orange border
- `grid-card` - Alternative grid card with border and hover lift effect

## Search & Grid Layout
- `search-grid` - Search results grid (1 col mobile, 2 cols md+)
- `grid-single-item-top-item` - Top item in grid with badges
- `grid-avatar` - Avatar in grid cards (60x60, rounded, bordered)
- `overlay-gradient` - Dark gradient overlay for images
- `grid-footer` - Footer section in grid cards

## Badges
- `badge` - Base badge (uppercase, 10px text, 24px height)
- `badge-open` - Green badge for open status
- `badge-closed` - Red badge for closed status
- `badge-light` - Light/transparent badge for overlays

## Images
- `image-container-landscape` - 16:9 aspect ratio container
- `image-container-portrait` - 3:4 aspect ratio container
- `image-container-square` - 1:1 square aspect ratio container

## Buttons
### Base & Sizes
- `btn` - Base button with shine animation on hover
- `btn-lg` - Large button (h-14, px-7, text-base)
- `btn-md` - Medium button (h-12, px-6, text-sm)
- `btn-sm` - Small button (h-10, px-5, text-sm)
- `btn-xs` - Extra small button (h-8, px-4, text-xs)
- `btn-rounded` - Rounded full button

### Solid Buttons
- `btn-primary` - Primary blue button
- `btn-secondary` - Light gray button with border
- `btn-success` - Green button
- `btn-danger` - Red button
- `btn-warning` - Yellow button
- `btn-info` - Sky blue button
- `btn-dark` - Dark/black button
- `btn-purple` - Purple button
- `btn-seegreen` - Cyan button

### Outline Buttons
- `btn-outline-primary` - Primary outline button
- `btn-outline-success` - Success outline button
- `btn-outline-danger` - Danger outline button
- `btn-outline-warning` - Warning outline button
- `btn-outline-info` - Info outline button
- `btn-outline-dark` - Dark outline button
- `btn-outline-secondary` - Secondary outline button

### Other Button Styles
- `icon-button` - Small gray icon buttons with hover effect
- `bkmrk-btn` - Floating bookmark button (absolute positioned, bottom-right)

## Forms
### Form Controls
- `form-control` - Base input/textarea (h-14, rounded-md)
  - `form-control.light` - Light variant (white bg)
  - `form-control.dark` - Dark variant (dark bg, white text)
- `textarea.form-control` - Textarea variant (h-150px)
- `lableTitle` - Form label styling
- `lableTitle .lableTip` - Primary colored tip in label

### Form Groups
- `form-group.form-border .form-control` - Bordered form control with focus states

### Checkboxes/Radio
- `form-check` - Checkbox/radio container (relative positioning)
- `form-check-input` - Checkbox/radio input styling
- `form-check.lg` - Large checkbox/radio variant (1.4rem)

### Button Checks
- `btn-check` - Button checkbox states (hover, focus, checked)
- `btn-check.outline` - Outline variant for button checkbox

### Select2 Dropdowns
- `.select2-container--default .select2-selection--single` - Single select styling (h-14)
- `.select2-dropdown` - Dropdown menu styling
- `.select2-results__option--selected` - Selected option styling
- `.select2-selection--multiple` - Multi-select container (min-h-14)
- `.select2-selection--multiple .select2-selection__choice` - Selected choice tags

## Filter Components
### Filter Search
- `filter-search-box` - Filter search container (h-14, mb-6)
- `filtersearch-title` - Filter section title (uppercase, small, semibold)

### Filter Buttons
- `filterButton` - Filter button container with flex layout
- `filterButton .filterFlex` - Flex item in filter button
- `filterButton .filterFlex .btn` - Individual filter button (h-45px, bordered)
- `filterButtons` - Filter action buttons bar (h-52px, primary subtle bg)
- `filterFlex` - Filter flex wrapper
- `filterFlex .btn` - Button in filter flex

### Filter Sidebar
- `filter-sidebar .offcanvas-header` - Hidden offcanvas header
- `filter-sidebar .search-inner` - Search inner with border

## Offcanvas Menu
- `offcanvas-menu` - Offcanvas menu container (dashboard bg)
- `offcanvas-menu .offcanvas-header` - Header with bottom border
- `offcanvas-menu .offcanvas-header .btn-closes` - Close button (w-6 h-6, rounded-full)
- `offcanvas-menu .offcanvas-body` - Body with no padding
- `offcanvas-menu .offcanvas-body ul li a` - Menu links with hover states
- `offcanvas-menu .offcanvas-body ul li a.active` - Active menu link
- `offcanvas-menu .offcanvas-body ul li a .countTag` - Count badge on menu items

## Search Bar
- `search-bar-body` - Search bar container (flex row with spacing)
- `search-bar-input-field-style` - Search input field (flex-1, p-4, rounded)
- `search-bar-button` - Search button (font-medium, px-6 py-4)

## Typography
- `section-header` - Section heading (lg, semibold, gray)
- `section-title` - Main page title (responsive 2xl→4xl, bold, primary)
- `list-item-title` - List item title (base, semibold, line-clamp-1)

### Font Families
- `font-chillax` - Chillax custom font (cursive)
- `font-sans` - Default sans-serif

### Line Heights
- `leading-custom` - 19.5px custom line height

## Layout & Flexbox
- `col-start` - Flex column aligned to start
- `row-VCenter` - Flex row with vertical center alignment
- `row-center` - Flex row centered both ways
- `row-vCenter-hBetween` - Flex row with space-between and vertical center

## Containers & Sections
- `section-card` - Standard section wrapper with container + responsive padding
- `perf-card` - Performance/metric display card (white, centered, shadow)

## Logo Components
- `logo-container` - Flex container for logo
- `logo-icon` - Logo image (w-10)
- `logo-text` - Logo text container (hidden on mobile)
- `logo-title` - Main logo text (20px, semibold)
- `logo-subtitle` - Logo subtitle (8-10px, responsive)

## Status & Utilities
- `success-box` - Green background success container
- `failure-box` - Red background error container
- `footer` - Page footer styling
- `animate-fade-in` - Fade-in animation
- `no-scrollbar` - Hide scrollbar
- `zoom-container` - Container for zoom effects
- `zoom-image` - Image with hover zoom effect

## Color Palette (Tailwind Config)
### Primary Colors
- `bg-primary` / `text-primary` / `border-primary` - #1E4174 (main brand color)
- `bg-primary-light` / `text-primary-light` - #0067FF
- `bg-primary-lighter` / `text-primary-lighter` - #2A5BA3
- `bg-primary-lightest` / `text-primary-lightest` - #A3C2E6
- `bg-primary-subtle` / `text-primary-subtle` - #cfe2ff
- `border-primary-border` - #cfe2ff
- `bg-primary-bgsubtle` - #e8f0ff (light primary background)
- `bg-primary-dark` / `text-primary-dark` - #132B4E

### Status Colors
- `bg-success` / `text-success` / `border-success` - #198754 (green)
  - `bg-success-subtle` - #d1e7dd
- `bg-danger` / `text-danger` / `border-danger` - #dc3545 (red)
  - `bg-danger-subtle` - #f8d7da
- `bg-warning` / `text-warning` / `border-warning` - #ffc107 (yellow)
  - `bg-warning-subtle` - #fff3cd
- `bg-info` / `text-info` / `border-info` - #0dcaf0 (cyan)
  - `bg-info-subtle` - #cff4fc

### Dark & Light
- `bg-dark` / `text-dark` / `border-dark` - #212529
  - `bg-dark-subtle` - #ced4da
  - `text-dark-text` - #212529
- `bg-light` - #f7f7f7
  - `bg-light-gray` - #ffffffa8 (transparent white)

### Neutral & Utility
- `bg-secondary` / `text-secondary` / `border-secondary` - #6c757d (gray)
- `text-muted` - #6c757d (muted gray text)
- `text-paragraphColor` - #212529 (paragraph text)
- `bg-white` / `text-white` - #ffffff

### Business Status
- `bg-list-open` / `text-list-open` - #27a860 (business open green)
- `bg-list-close` / `text-list-close` - #d73939 (business closed red)
- `bg-featured-list` / `border-featured-list` - #FF9800 (featured orange)
- `bg-price` / `text-price` - #97bf25 (pricing green)
- `bg-booking` / `text-booking` - #ff5500 (booking orange/red)

### Borders & Backgrounds
- `border-border` - #ededed (default border)
- `bg-dashboard-bg` - #2e3338 (dashboard dark bg)

### Grid Overlays
- `bg-grid-900` - rgba(35,35,37,0.9) (dark overlay 90%)
- `bg-grid-450` - rgba(35,35,37,0.45) (medium overlay 45%)

## Background Gradients
- `bg-gradient-radial` - Radial gradient
- `bg-gradient-conic` - Conic gradient (180deg from center)