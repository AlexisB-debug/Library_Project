console.log("Hello World!\n==========\n");

// PROJECT Section
console.log("PROJECT:\n==========\n");

const books = [
    {
        id: 1,
        title: "The Name of the Wind",
        author: "Patrick Rothfuss",
        read: true,
        favorite: true,
    }
];

class Book {
    constructor(id, title, author, read, favorite) {
        this.id = id;
        this.title = title;
        this.author = author;
        this.read = read;
        this.favorite = favorite;
    }
}

class Library {
    constructor(books) {
        this.bookCount = books.length;
        this.books = books;
        this.tbody = document.querySelector("#table tbody");

        // Render the existing books.
        this.books.forEach(book => this.renderBook(book));
    }

    markRead(checkbox, id) {
        const book = this.books.find(book => book.id === id);
        if (book) {
            book.read = true;
            checkbox.checked = true;
            checkbox.disabled = true;
        }
    }

    toggleFavorite(button, id) {
        const book = this.books.find(book => book.id === id);
        if (book) {
            // Flip the boolean between true and false
            book.favorite = !book.favorite;
            button.textContent = book.favorite ? "\u2605" : "\u2606";
            button.classList.toggle("favorited", book.favorite);
        }
    }

    removeBook(id) {
        // Remove the book from the books array
        this.books = this.books.filter(book => book.id !== id);

        // Find and remove the matching table row from the DOM
        const row = document.getElementById(id);
        if (row) {
            row.remove();
        }
    }

    addBook() {
        // Select the title, author, read, and favorite inputs from the form.
        const titleInput = document.querySelector("#title");
        const authorInput = document.querySelector("#author");
        const readInput = document.querySelector("#read");
        const favoriteInput = document.querySelector("#favorite");

        // Increment bookCount once to get the next unique ID
        this.bookCount++;

        const newBook = new Book(
            this.bookCount,
            titleInput.value,
            authorInput.value,
            readInput.checked,
            favoriteInput.checked,
        );

        // Push the new book instance into the books array
        this.books.push(newBook);

        // Render the new book in the table.
        this.renderBook(newBook);

        // Reset the form for the next entry
        document.querySelector("#form").reset();
    }

    renderBook(book) {
        // Create a new table row
        const newRow = document.createElement("tr");
        newRow.id = book.id;

        // Create new table data cells
        const titleCell = document.createElement("td");
        const authorCell = document.createElement("td");
        const readCell = document.createElement("td");
        const favoriteCell = document.createElement("td");
        const removeCell = document.createElement("td");

        titleCell.textContent = book.title;
        authorCell.textContent = book.author;

        // Create a checkbox for the read cell
        const readCheckbox = document.createElement("input");
        readCheckbox.type = "checkbox";
        readCheckbox.checked = book.read;
        readCheckbox.disabled = book.read;

        // Add an event listener so clicking the checkbox triggers markRead
        // Once a book is marked as read, the checkbox is disabled.
        // Without a database, accidental marks exist only in the browser's DOM
        // and reset on refresh.
        readCheckbox.addEventListener("click", () => {
            this.markRead(readCheckbox, book.id);
        });

        // Create a toggle button for the favorite cell
        const favoriteBtn = document.createElement("button");
        favoriteBtn.type = "button";
        favoriteBtn.classList.add("star-btn");
        if (book.favorite) {
            favoriteBtn.classList.add("favorited");
        }
        favoriteBtn.textContent = book.favorite ? "\u2605" : "\u2606";
        favoriteBtn.addEventListener("click", () => {
            this.toggleFavorite(favoriteBtn, book.id);
        });

        // Creat a Remove button for the remove cell
        const removeBtn = document.createElement("button");
        removeBtn.textContent = "Remove";
        removeBtn.type = "button";
        removeBtn.addEventListener("click", () => {
            this.removeBook(book.id);
        });

        readCell.appendChild(readCheckbox);
        favoriteCell.appendChild(favoriteBtn);
        removeCell.appendChild(removeBtn);

        newRow.appendChild(titleCell);
        newRow.appendChild(authorCell);
        newRow.appendChild(readCell);
        newRow.appendChild(favoriteCell);
        newRow.appendChild(removeCell);

        this.tbody.appendChild(newRow);
    }
}

const library = new Library(books);

const form = document.querySelector("#form");

// Handle form submissions
form.addEventListener("submit", (event) => {
    event.preventDefault();
    library.addBook();
});
