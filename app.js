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

        // Sort & pin controls
        this.sortBySelect = document.querySelector("#sortBy");
        this.favoritesFirstCheckbox = document.querySelector("#favoritesFirst");
        this.unreadFirstCheckbox = document.querySelector("#unreadFirst");

        // Re-render whenever any sort or pin option changes
        this.sortBySelect.addEventListener("change", () => this.renderAllBooks());
        this.favoritesFirstCheckbox.addEventListener("change", () => this.renderAllBooks());
        this.unreadFirstCheckbox.addEventListener("change", () => this.renderAllBooks());

        // Render the existing books.
        this.renderAllBooks();
    }

    // Strip leading "The ", "A ", or "An " for accurate title sorting
    normalizeTitle(title) {
        // Regex breakdown: /.../ encloses pattern, ^ matches start, \s+ matches 1+ whitespace, i ignores case
        return title.trim().replace(/^(the|a|an)\s+/i, "");
    }

    // Extract the last word of the author's name (handles extra whitespace safely)
    getAuthorLastName(author) {
        // Same \s+ regex token: splits on one or more consecutive whitespace characters
        const namePieces = author.trim().split(/\s+/);
        return namePieces[namePieces.length - 1];
    }

    sortBooks() {
        const sortBy = this.sortBySelect.value;
        const favoritesFirst = this.favoritesFirstCheckbox.checked;
        const unreadFirst = this.unreadFirstCheckbox.checked;

        this.books.sort((a, b) => {
            // Pin favorites first (if enabled)
            if (favoritesFirst && a.favorite !== b.favorite) {
                // In .sort(), -1 places 'a' before 'b', while 1 places 'b' before 'a'
                return a.favorite ? -1 : 1;
            }

            // Pin unread first (if enabled)
            if (unreadFirst && a.read !== b.read) {
                // This uses the same .sort() rule, returning -1 to keep 'a' first if it is unread.
                return !a.read ? -1 : 1;
            }

            // Apply primary dropdown sort
            if (sortBy === "title") {
                // localeCompare() ensures true alphabetical sorting regardless of capitalization
                return this.normalizeTitle(a.title).localeCompare(this.normalizeTitle(b.title));
            }

            if (sortBy === "author") {
                // Sort by family name first, then fall back to the full author name if family names match
                // Same localeCompare() rule: sorts alphabetically regardless of capitalization
                return (
                    this.getAuthorLastName(a.author).localeCompare(
                        this.getAuthorLastName(b.author)
                    ) || a.author.localeCompare(b.author)
                );
            }

            // Default: "order-added" (ascending ID)
            return a.id - b.id;
        });
    }

    renderAllBooks() {
        this.tbody.innerHTML = "";
        this.sortBooks();
        this.books.forEach((book) => this.renderBook(book));
    }

    markRead(checkbox, id) {
        const book = this.books.find(book => book.id === id);
        if (book) {
            book.read = true;
            checkbox.checked = true;
            checkbox.disabled = true;

            // Re-sort automatically if "Unread first" is active
            if (this.unreadFirstCheckbox.checked) {
                this.renderAllBooks();
            }
        }
    }

    toggleFavorite(button, id) {
        const book = this.books.find(book => book.id === id);
        if (book) {
            // Flip the boolean between true and false
            book.favorite = !book.favorite;
            button.textContent = book.favorite ? "\u2605" : "\u2606";
            button.classList.toggle("favorited", book.favorite);

            // Re-sort automatically if "Favorites first" is active
            if (this.favoritesFirstCheckbox.checked) {
                this.renderAllBooks();
            }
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

        // Re-render using the active sort & pin rules
        this.renderAllBooks();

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
        // Without persistent storage, accidental marks exist only in memory/DOM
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

        // Create a "Remove" button for the remove cell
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
