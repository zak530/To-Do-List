import { Hono } from "hono";

const app = new Hono();

// READ - Legge tutti i task
app.get("/api/todos", async (c) => {
    const { results } = await c.env.DB
        .prepare("SELECT * FROM todos")
        .all();

    return c.json(results);
});

// CREATE - Aggiunge un task
app.post("/api/todos", async (c) => {
    const body = await c.req.json();

    if (!body.title) {
        return c.json({ error: "Il titolo del task è obbligatorio" }, 400);
    }

    await c.env.DB
        .prepare("INSERT INTO todos (title, completed, genre) VALUES (?, 0, ?)")
        .bind(body.title, body.genre || null)
        .run();

    return c.json({ message: "Task aggiunto" }, 201);
});

// UPDATE - Modifica un task
app.put("/api/todos/:id", async (c) => {
    const id = c.req.param("id");
    const body = await c.req.json();

    await c.env.DB
        .prepare("UPDATE todos SET title = ?, completed = ? WHERE id = ?")
        .bind(body.title, body.completed, id)
        .run();

    return c.json({ message: "Task aggiornato" });
});

// DELETE - Elimina un task
app.delete("/api/todos/:id", async (c) => {
    const id = c.req.param("id");

    await c.env.DB
        .prepare("DELETE FROM todos WHERE id = ?")
        .bind(id)
        .run();

    return c.json({ message: "Task eliminato" });
});

// SEARCH - Cerca task per genere
app.get("/api/todos/search", async (c) => {
    const genre = c.req.query("genre");

    if (!genre) {
        return c.json({ error: "Il parametro 'genre' è obbligatorio" }, 400);
    }

    const { results } = await c.env.DB
        .prepare("SELECT * FROM todos WHERE genre = ?")
        .bind(genre)
        .all();

    return c.json(results);
});
export default app;