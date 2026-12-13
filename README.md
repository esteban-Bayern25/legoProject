# LEGO set tracker

A small web app for keeping track of LEGO sets you care about. Open it in a browser, pick a theme, and see the retail price and the price you hope to pay. You can add a set by number, name, theme, and price. Each saved set includes search links for Amazon, Walmart, and LEGO.com.

Those links open a store search for the set number printed on the box. They do not look up a live sale price, so the page does not mark a store discount.

Saved sets live in an in-memory database. They reset to the sample sets when the app restarts.

## Technology stack

- **Java 21**
- **Spring Boot 3.3** for the web application
- **Spring Web** for the REST API and the home page
- **Spring Data JPA** and **Hibernate** for saving sets
- **Bean Validation** for required set fields
- **H2** in-memory database
- **HTML, CSS, and JavaScript** for the page, served by Spring Boot
- **JUnit** through Spring Boot’s test starter
- **Gradle** to build and run the app

## Run it

From the project folder, with Java 21 installed:

```bash
./gradlew bootRun
```

Then open [http://localhost:8080](http://localhost:8080).

## What the page does

1. **Pick a theme.** Star Wars and Lord of the Rings appear when a set is saved. Icons, One Piece, and Botanicals are always listed.
2. **See the sets.** Each card shows the set number, piece count, retail price, and your target price.
3. **Add a set.** Enter the set number, name, theme, and retail price. Piece count and target price are optional.
4. **Switch color.** The light-bulb and moon button toggles light and dark mode and remembers the choice in the browser.
5. **Search stores.** Amazon, Walmart, and LEGO.com links search for the set number without the `-1` version suffix.

## API

Sets are stored through `/api/v1/sets`.

- `GET /api/v1/sets` returns every saved set
- `GET /api/v1/sets/{setNumber}` returns one set
- `POST /api/v1/sets` adds a set
- `DELETE /api/v1/sets/{id}` removes a set
