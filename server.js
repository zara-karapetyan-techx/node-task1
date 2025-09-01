const http = require("http");
const { v4: uuidv4 } = require("uuid");

/*
  In package.json I use uuid version ~8.3.2.
  The tilde (~) means we only get small bug fixes (8.3.x).
  This makes the project more stable, because bigger changes are not installed automatically.
  In real projects, teams want their code to work the same on every computer and server.
  If versions update too much by themselves, things can break.
  ^ (caret) allows bigger updates (new features, but still same major version).
  ~ (tilde) only bug fixes, safer.
  - exact version no updates at all, always the same.
*/

const chalk = require("chalk");

class AppError extends Error {
  constructor(message = "Application Error", status = 500, code = "APP_ERROR") {
    super(message);
    this.status = status;
    this.code = code;
  }
}

class NotFoundError extends AppError {
  constructor(message = "Not Found") {
    super(message, 404, "NOT_FOUND");
  }
}

class ValidationError extends AppError {
  constructor(message = "Validation Error") {
    super(message, 400, "VALIDATION_ERROR");
  }
}

const students = [
  { id: uuidv4(), name: "Ani" },
  { id: uuidv4(), name: "Zara" },
  { id: uuidv4(), name: "Mane" },
  { id: uuidv4(), name: "Tigran" },
];

const classes = [
  { id: uuidv4(), name: "Math" },
  { id: uuidv4(), name: "Physics" },
  { id: uuidv4(), name: "History" },
  { id: uuidv4(), name: "English" },
];

function sendJSON(res, status, data) {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(data));
}

function sendText(res, status, text) {
  res.writeHead(status, { "Content-Type": "text/plain; charset=utf-8" });
  res.end(text);
}

const server = http.createServer((req, res) => {
  try {
    const { pathname } = new URL(req.url, `http://${req.headers.host}`);

    if (req.method === "GET" && pathname === "/") {
      return sendText(res, 200, "Welcome to the School API");
    }

    if (req.method === "GET" && pathname === "/students") {
      return sendJSON(res, 200, students);
    }

    if (req.method === "GET" && pathname === "/classes") {
      return sendJSON(res, 200, classes);
    }

    if (req.method === "GET" && pathname === "/students/random") {
      const i = Math.floor(Math.random() * students.length);
      return sendJSON(res, 200, students[i]);
    }

    if (req.method === "GET" && pathname === "/classes/random") {
      const i = Math.floor(Math.random() * classes.length);
      return sendJSON(res, 200, classes[i]);
    }

    const parts = pathname.split("/").filter(Boolean);

    if (req.method === "GET" && parts.length === 2 && parts[0] === "students") {
      const id = parts[1];
      if (!id || id.length !== 36 || !id.includes("-")) {
        throw new ValidationError(`Invalid student id '${id}'`);
      }
      const s = students.find((x) => x.id === id);
      if (!s) throw new NotFoundError(`Student with id ${id} not found`);
      return sendJSON(res, 200, s);
    }

    if (req.method === "GET" && parts.length === 2 && parts[0] === "classes") {
      const id = parts[1];
      if (!id || id.length !== 36 || !id.includes("-")) {
        throw new ValidationError(`Invalid class id '${id}'`);
      }
      const c = classes.find((x) => x.id === id);
      if (!c) throw new NotFoundError(`Class with id ${id} not found`);
      return sendJSON(res, 200, c);
    }

    throw new NotFoundError("Route not found");
  } catch (err) {
    console.error(
      chalk.red(`${req.method} ${req.url}`) +
        chalk.yellow(
          ` -> ${err.status || 500} ${err.code || "INTERNAL_ERROR"}`
        ) +
        `: ${err.message}`
    );
    const status = err.status || 500;
    const body = {
      error: err.code || "INTERNAL_ERROR",
      message: err.message || "Internal Server Error",
    };
    res.writeHead(status, {
      "Content-Type": "application/json; charset=utf-8",
    });
    res.end(JSON.stringify(body));
  }
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(chalk.green(`✔ Server running at http://localhost:${PORT}`));
});
