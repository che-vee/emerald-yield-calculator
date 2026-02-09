# Contributing to Emerald Stay Rental Yield Calculator

Guidelines for AI contributors working on this rental yield calculator project, including architecture patterns, code style and best practices.

---

## Project Overview

**Purpose**: Web-based rental yield calculator with ML-powered predictions for property investment analysis

**Tech Stack**:
- Backend: Node.js 20+, Express.js 4.18, Mongoose 9.x
- Frontend: EJS templates, Bootstrap 5.3, Vanilla JavaScript
- Database: MongoDB 7+
- ML: ml-regression library for linear regression
- Containerization: Docker, Docker Compose

**Key Business Rules**:
- Commission: 30% (Year 1) → 25% (Year 2) → 20% (Year 3+)
- Validation: Purchase price ≥ €1, Monthly rent ≥ €1, Annual fee ≥ €0
- ML Features: Surface (10-1000m²), Bedrooms (1-10), Location Score (1-10)
- Email: Required, validated format, stored lowercase



## Architecture Patterns

**Layered Architecture**: Presentation → Routes → Services → Models → Database

**Design Principles**:
- Routes handle HTTP only, delegate to services
- Services contain business logic
- Constants in `config/constants.js` (no magic numbers)
- Centralized error handling in `middleware/errorHandler.js`
- Shared utilities in `utils/` (validation, calculations, errors)



## Code Style

**Naming**: `camelCase` (vars/functions), `UPPER_SNAKE_CASE` (constants), `PascalCase` (classes), `camelCase.js` (files)

**Patterns**:
- Use `async/await` (not callbacks)
- Add JSDoc for public functions
- Comments explain WHY, not WHAT
- File structure: requires → constants → helpers → exports

**Example**:
```javascript
// ✅ GOOD
async function createSimulation(data) {
  const validation = validateSimulationInputs(data);
  if (!validation.isValid) throw new Error(validation.error);
  const results = calculateYield(data.purchasePrice, data.monthlyRent, data.annualRentalFee);
  const simulation = new Simulation({ ...data, results });
  await simulation.save();
  return simulation;
}
```

### EJS Guidelines

**Template Structure**:
- Use `<%- include('partials/header') %>` for reusable components
- Keep logic minimal in templates (prefer server-side data preparation)
- Use `<%= %>` for escaped output, `<%- %>` for raw HTML (use carefully)

**Best Practices**:
- Pass data from routes, don't fetch in templates
- Use Bootstrap classes for styling (don't add inline styles)
- Keep JavaScript in separate files (`public/js/`)
- Use semantic HTML5 elements

**Example**:
```ejs
<!-- ✅ GOOD: Clean template with server data -->
<div class="container">
  <h1><%= title %></h1>
  <form id="calculator-form">
    <input type="email" name="email" required>
  </form>
</div>

<!-- ❌ BAD: Logic in template -->
<% if (someComplexCalculation()) { %>
  <!-- complex logic here -->
<% } %>
```

**Common Patterns**:
- Forms: Use Bootstrap form classes (`form-control`, `form-label`, `mb-3`)
- Error messages: Display server-side errors in alert components
- Tables: Use Bootstrap table classes for admin views

### CSS Guidelines

**Framework**: Use Bootstrap 5.3 classes first, custom CSS only when needed

**File Organization**:
- Custom styles in `src/public/css/` (e.g., `custom.css`)
- Bootstrap loaded via CDN or npm (check existing setup)
- Keep custom CSS minimal and scoped

**Best Practices**:
- Prefer Bootstrap utility classes (`mb-3`, `text-center`, `btn-primary`)
- Use CSS variables for colors if custom theme needed
- Mobile-first responsive design
- Avoid `!important` unless absolutely necessary

**Example**:
```css
/* ✅ GOOD: Scoped, minimal custom CSS */
.calculator-container {
  max-width: 800px;
  margin: 0 auto;
}

/* ❌ BAD: Overriding Bootstrap unnecessarily */
.btn {
  background-color: blue !important;
}
```

**Responsive Design**:
- Use Bootstrap breakpoints (`sm`, `md`, `lg`, `xl`)
- Test on mobile, tablet, desktop
- Keep forms readable on small screens

---

## Project Structure

```
src/
├── app.js                    # Express app setup
├── config/
│   ├── constants.js          # All constants, validation rules
│   └── database.js           # MongoDB connection
├── middleware/
│   └── errorHandler.js       # Global error handler
├── models/
│   └── Simulation.js         # Mongoose schema
├── routes/
│   └── api.js                # API endpoints
├── services/
│   ├── simulationService.js  # Business logic
│   └── predictionService.js  # ML predictions
├── utils/
│   ├── calculations.js       # Yield formulas
│   ├── validation.js         # Validation functions
│   └── errors.js             # Custom errors
├── views/                    # EJS templates
└── public/                   # Static assets (CSS, JS, images)
```

**Responsibilities**:
- `routes/`: HTTP only, delegate to services
- `services/`: Business logic, calculations
- `models/`: Mongoose schemas
- `utils/`: Pure functions (validation, calculations)
- `config/`: Constants and configuration

## Implementation Patterns

**Route Pattern**: Routes handle HTTP only, delegate to services
```javascript
router.post('/simulations', async (req, res, next) => {
  try {
    const simulation = await simulationService.createSimulation(req.body);
    res.status(201).json(simulation.toJSON());
  } catch (error) {
    next(error);
  }
});
```

**Service Pattern**: Validate → Calculate → Save → Return
```javascript
async function createSimulation(data) {
  const validation = validateSimulationInputs(data);
  if (!validation.isValid) throw new Error(validation.error);
  const results = calculateYield(data.purchasePrice, data.monthlyRent, data.annualRentalFee);
  const simulation = new Simulation({ ...data, results });
  await simulation.save();
  return simulation;
}
```

**Validation**: Use shared utilities from `utils/validation.js` (don't duplicate)

**Error Handling**: Pass errors to middleware with `next(error)`, handled centrally

**Constants**: Always use `config/constants.js` (no magic numbers)

---

## Common Tasks

**Add API Endpoint**: Route → Service → Validation → Constants (if needed)

**Add Input Field**: Model schema → Validation → Calculations (if needed) → View → Client JS

**Modify Calculation**: Constants → Calculations → Test

**Add Validation Rule**: `utils/validation.js` → `config/constants.js`

---

## File Modification Guidelines

**Before Making Changes**:
1. Identify all affected files (use Key Files Reference table)
2. Check existing patterns in similar files
3. Verify constants exist in `config/constants.js` (add if needed)

**Modification Order**:
1. **Constants** (`config/constants.js`) - Add/update validation rules, limits
2. **Models** (`models/*.js`) - Update schema if database changes needed
3. **Validation** (`utils/validation.js`) - Add validation functions
4. **Business Logic** (`services/*.js`) - Update calculations, processing
5. **Routes** (`routes/*.js`) - Add/update endpoints
6. **Views** (`views/*.ejs`) - Update UI templates
7. **Client JS** (`public/js/*.js`) - Update frontend logic
8. **CSS** (`public/css/*.css`) - Add styles if needed

**File Naming**:
- Services: `*Service.js` (e.g., `simulationService.js`)
- Utils: Descriptive name (e.g., `calculations.js`, `validation.js`)
- Models: Singular PascalCase (e.g., `Simulation.js`)
- Views: Descriptive name (e.g., `calculator.ejs`, `admin.ejs`)

**Import/Require Order**:
```javascript
// 1. External dependencies
const express = require('express');
const mongoose = require('mongoose');

// 2. Internal modules (config, models, utils)
const { PROPERTY_VALIDATION } = require('../config/constants');
const Simulation = require('../models/Simulation');
const { validateSimulationInputs } = require('../utils/validation');

// 3. Local constants
const MAX_RESULTS = 100;
```

**Breaking Changes**:
- If changing API response format, update all consumers
- If changing validation rules, update both client and server
- If changing database schema, consider migration strategy

---

## Database Operations

**Creating**: `new Simulation({...}).save()` or `Simulation.create({...})`

**Querying**: Use `.lean()` for read-only queries
```javascript
const simulations = await Simulation.find().sort('-createdAt').lean();
```

**Updating**: `findByIdAndUpdate(id, data, { new: true, runValidators: true })`

**Deleting**: `findByIdAndDelete(id)` or `deleteMany(filter)`

**Validation**: Mongoose validates automatically on save()

---

## ML Model Integration

**Models**: JSON files in `ml/models/` (daily-rate-model.json, occupancy-model.json)

**Loading**: Models loaded at startup in `services/predictionService.js`

**Predictions**: Validate inputs → Extract weights → Calculate → Return non-negative

**Retraining**:
```bash
node ml/scripts/1-analyze-data.js
node ml/scripts/2-train-rate-model.js
node ml/scripts/3-calculate-occupancy-stats.js
docker compose restart app
```

---



## Security & Performance

**Security**:
- Validate inputs (client + server)
- Sanitize emails (trim, lowercase)
- Use Mongoose (prevents injection)
- Don't expose internal errors in production

**Performance**:
- Use `.lean()` for read-only queries
- Add indexes for frequently queried fields
- ML models cached in memory at startup
- Use `Promise.all()` for parallel operations

---

## Key Files Reference

| Task | Files to Edit |
|------|--------------|
| Add API endpoint | `src/routes/api.js`, `src/services/*.js` |
| Change calculation | `src/utils/calculations.js`, `src/config/constants.js` |
| Add validation rule | `src/utils/validation.js`, `src/config/constants.js` |
| Modify database schema | `src/models/*.js` |
| Update UI | `src/views/*.ejs`, `src/public/css/*.css` |
| Change client logic | `src/public/js/*.js` |
| Retrain ML model | `ml/scripts/*.js`, `ml/data/*.csv` |
| Add middleware | `src/middleware/*.js`, `src/app.js` |


---

## Change Checklist

Before submitting changes, verify:

**Code Quality**:
- [ ] Code follows project style guidelines
- [ ] Constants used instead of magic numbers
- [ ] No `console.log` statements left in code
- [ ] Error handling is appropriate
- [ ] Validation implemented correctly (client + server)

**Architecture**:
- [ ] Routes delegate to services (no business logic in routes)
- [ ] Services contain business logic (no HTTP handling)
- [ ] Shared utilities used (no duplicate code)
- [ ] Error handling uses middleware pattern

**Frontend**:
- [ ] EJS templates use Bootstrap classes
- [ ] Forms validate on both client and server
- [ ] Mobile responsive (test on small screens)
- [ ] No inline styles (use CSS classes)

**Database**:
- [ ] Mongoose schema updated if needed
- [ ] Validation rules match constants
- [ ] Queries use `.lean()` for read-only operations

**Testing**:
- [ ] Manual testing completed
- [ ] Edge cases tested (min/max values)
- [ ] Invalid inputs show proper errors
- [ ] API endpoints tested (if changed)

**Documentation**:
- [ ] Code comments explain WHY (not WHAT)
- [ ] JSDoc added for public functions
- [ ] Constants documented in `config/constants.js`

---

## Resources

### Documentation
- [Express.js Documentation](https://expressjs.com/) - Web framework
- [Mongoose Documentation](https://mongoosejs.com/) - MongoDB ODM
- [EJS Documentation](https://ejs.co/) - Template engine
- [Bootstrap 5 Documentation](https://getbootstrap.com/docs/5.3/) - CSS framework

### Node.js & JavaScript
- [Node.js Best Practices](https://github.com/goldbergyoni/nodebestpractices) - Node.js patterns and practices
- [MDN JavaScript Guide](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide) - JavaScript reference

### Machine Learning
- [ml-regression Library](https://github.com/mljs/regression) - Linear regression for Node.js
- [MongoDB Aggregation](https://www.mongodb.com/docs/manual/aggregation/) - Data aggregation patterns

### Development Tools
- [Docker Documentation](https://docs.docker.com/) - Containerization
- [MongoDB Documentation](https://www.mongodb.com/docs/) - Database operations

### Project-Specific
- [README.md](./README.md) - Project overview and setup
