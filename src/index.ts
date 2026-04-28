import express from "express";
import nunjucks from "nunjucks";

import events from "./events.json";

const app = express();
const port = 3000;

nunjucks.configure("src/views", {
	autoescape: true,
	express: app,
});

app.use(express.json());

interface Bookmark {
	id: number;
	url: string;
	title: string;
	tag?: string;
}

let bookmarks: Bookmark[] = [
	{ id: 1, url: "https://expressjs.com", title: "Express.js", tag: "node" },
	{
		id: 2,
		url: "https://typescriptlang.org",
		title: "TypeScript",
		tag: "typescript",
	},
	{ id: 3, url: "https://developer.mozilla.org", title: "MDN Web Docs" },
];

app.listen(port, () => {
	console.log(`Server is running on port: ${port}`);
});

app.get("/", (_req, res) => {
	res.render("index.html");
});

app.get("/events", (_req, res) => {
	res.render("events.html", {
		events,
	});
});



app.get("/bookmarks", (req, res) => {
	const { tag } = req.query;

	if (tag) {
		const bookmarksByTag = bookmarks.filter((b) => b.tag === tag);

		res.status(200).json(bookmarksByTag);
	}

	res.status(200).json(bookmarks);
});

app.get("/bookmarks/:id", (req, res) => {
	const id = Number(req.params.id);

	const bookmark = bookmarks.find((b) => b.id === id);

	if (!bookmark) {
		res.status(404).json({ error: "Bookmark not found" });
		return;
	}

	res.status(200).json(bookmark);
});

app.post("/bookmarks", (req, res) => {
	const { title, url } = req.body;

	if (!title) {
		res.status(400).json({ error: "Missing required title: title" });
		return;
	}

	if (!url) {
		res.status(400).json({ error: "Missing required title: url" });
		return;
	}

	const newBookmark = {
		id: bookmarks.length + 1,
		url: "https://some-url.com",
		title: "New bookmark",
		tag: "Node.js",
	};

	bookmarks.push(newBookmark);

	res.status(201).json(newBookmark);
});

app.patch("/bookmarks/:id", (req, res) => {
	const id = Number(req.params.id);
	const updates = req.body;

	const index = bookmarks.findIndex((b) => b.id === id);

	if (index === -1) {
		res.status(404).json({ error: "Bookmark not found" });
		return;
	}

	const updatedBookmark = { ...bookmarks[index], ...updates };

	bookmarks[index] = updatedBookmark;

	res.status(200).json(updatedBookmark);
});

app.delete("/bookmarks/:id", (req, res) => {
	const id = Number(req.params.id);

	bookmarks = bookmarks.filter((b) => b.id !== id);

	res.status(204).json();
});
