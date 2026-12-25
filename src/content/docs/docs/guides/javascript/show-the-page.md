---
title: "Show the page"
editUrl: "https://github.com/Baseveo/baseveo-site/edit/main/src/docs/guides/javascript/README.md"
prev: false
next: false
tableOfContents: false
---

Both parts of the page start hidden, until the script knows whether someone is signed in.

```html title="index.html"
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Todos</title>
  </head>
  <body>
    <main>
      <form id="sign-in" hidden>
        <h1>Todos</h1>
        <input name="email" type="email" aria-label="Email" autocomplete="email" required />
        <input name="password" type="password" aria-label="Password" required />
        <button name="intent" value="sign-in">Sign in</button>
        <button name="intent" value="sign-up">Sign up</button>
      </form>
      <section id="todos" hidden>
        <h1>Todos of <span id="owner"></span></h1>
        <p id="empty" hidden>Nothing to do.</p>
        <ul id="rows"></ul>
        <form id="add">
          <input name="title" aria-label="Title" required />
          <button>Add</button>
        </form>
        <button id="sign-out">Sign out</button>
      </section>
      <p id="message" role="alert"></p>
    </main>
    <script type="module" src="/src/main.js"></script>
  </body>
</html>
```
