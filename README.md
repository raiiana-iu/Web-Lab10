# Assignment 10
File organization:
/assignment10                     (your existing repository, same root)
 ├─ compose.yaml
 ├─ server/
 │   ├─ models/
 │   │   ├─ Book.js
 │   │   └─ Author.js
 │   ├─ server.js
 │   ├─ seed.js
 │   ├─ .env.example
 │   ├─ package.json
 │   └─ package-lock.json
 ├─ client/
 │   ├─ src/
 │   │   ├─ api/ (books.js, authors.js)
 │   │   ├─ components/
 │   │   ├─ App.jsx
 │   │   └─ main.jsx
 │   ├─ .env.example
 │   ├─ index.html
 │   └─ package.json
 ├─ .gitignore
 └─ README.md



Start MongoDB:
docker compose up -d

Start the server:
cd server
npm install
npm run seed
npm run dev

Start the client in another terminal:

cd client
npm install
npm run dev
Open http://localhost:5173.



Testing:
1-Filter books
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
X-Total-Count: 1
Content-Type: application/json; charset=utf-8
Content-Length: 279
ETag: W/"117-B/ZQ/iHoq3JNYp3flIvfJSRDEmU"
Date: Sun, 29 Nov 2026 15:34:35 GMT
Connection: keep-alive
Keep-Alive: timeout=5

[{"title":"Pride and Prejudice","author":{"name":"Jane Austen","id":"6b0c411a183792f14e1c412d"},"year":1813,"genre":"fiction","read":true,"rating":5,"tags":["classic"],"createdAt":"2026-11-29T15:13:30.900Z","updatedAt":"2026-11-29T15:13:30.900Z","id":"6b0c411a183792f14e1c4131"}]

2-Get one book
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 266
ETag: W/"10a-tkJG4J32t5SQih//lWz6ep18Qp0"
Date: Sun, 29 Nov 2026 15:39:46 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"The Last Man","author":{"name":"Mary Shelley","id":"6b0c411a183792f14e1c4130"},"year":1826,"genre":"fiction","read":false,"rating":null,"tags":[],"createdAt":"2026-11-29T15:13:30.901Z","updatedAt":"2026-11-29T15:13:30.901Z","id":"6b0c411a183792f14e1c4138"}

3-Statistics before a change
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 99
ETag: W/"63-2vCLMNaztEVebZGZhH4D935bNRE"
Date: Sun, 29 Nov 2026 15:40:49 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":8,"read":2,"unread":6,"averageRating":4.5,"byGenre":{"fiction":4,"fantasy":2,"science":2}}

4-Create a valid book
HTTP/1.1 201 Created
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Location: /api/books/6b0c48bb223525c3ad2943f0
Content-Type: application/json; charset=utf-8
Content-Length: 274
ETag: W/"112-c3O5/aEzG4udKmSKCKRtqfMTD3w"
Date: Sun, 29 Nov 2026 15:46:03 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"title":"Assignment Test Book","author":{"name":"Carl Sagan","id":"6b0c411a183792f14e1c412f"},"year":2020,"genre":"fiction","read":true,"rating":4,"tags":["test"],"createdAt":"2026-11-29T15:46:03.108Z","updatedAt":"2026-11-29T15:46:03.108Z","id":"6b0c48bb223525c3ad2943f0"}

5-Statistics after a change
HTTP/1.1 200 OK
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 99
ETag: W/"63-i+kYhVi5RM5XZz0HBTeWsHSfmyw"
Date: Sun, 29 Nov 2026 15:46:53 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"total":9,"read":3,"unread":6,"averageRating":4.3,"byGenre":{"fiction":5,"fantasy":2,"science":2}}


6-Invalid book body
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 132
ETag: W/"84-8xzHsujOhHyczFjF95aitIXlznQ"
Date: Sun, 29 Nov 2026 15:47:24 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Validation failed","details":["Path `title` is required.","Path `year` (999) is less than minimum allowed value (1000)."]}

7-Rating an unread book
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 104
ETag: W/"68-sDm/24fd79B5ru/6gJkefBJtjmI"
Date: Sun, 29 Nov 2026 15:47:55 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Validation failed","details":["Rating must be an integer and is allowed only for read books"]}


8-Malformed ID
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 28
ETag: W/"1c-yzeGeFbXoUp71HSkOL6vJVR7Lko"
Date: Sun, 29 Nov 2026 15:48:19 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Invalid ObjectId"}


9-Nonexistent book
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-bm7tJgu8FHlq5QU+Y6gDxOGPfRc"
Date: Sun, 29 Nov 2026 15:48:46 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Not found"}


10-Nonexistent author
HTTP/1.1 400 Bad Request
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 48
ETag: W/"30-iBPOc105Gkg8R374ywJ3UPXaO2M"
Date: Sun, 29 Nov 2026 15:49:19 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Author must be an existing author id"}


11-Duplicate book
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 51
ETag: W/"33-X01lJ6nzJEmgwxOr+mKN037V4/s"
Date: Sun, 29 Nov 2026 15:49:48 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Duplicate name or book title and author"}


12-Delete an author who has books
HTTP/1.1 409 Conflict
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 49
ETag: W/"31-FpMRCQXCtdZb55WYkRs0W17wb+o"
Date: Sun, 29 Nov 2026 15:50:10 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Cannot delete an author who has books"}


13-Delete a book
HTTP/1.1 204 No Content
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Date: Sun, 29 Nov 2026 15:56:32 GMT
Connection: keep-alive
Keep-Alive: timeout=5

14-Delete the same book again
HTTP/1.1 404 Not Found
X-Powered-By: Express
Access-Control-Allow-Origin: http://localhost:5173
Vary: Origin
Access-Control-Expose-Headers: X-Total-Count
Content-Type: application/json; charset=utf-8
Content-Length: 21
ETag: W/"15-bm7tJgu8FHlq5QU+Y6gDxOGPfRc"
Date: Sun, 29 Nov 2026 15:56:58 GMT
Connection: keep-alive
Keep-Alive: timeout=5

{"error":"Not found"}


db.books.findOne():
{
  _id: ObjectId('6b0c411a183792f14e1c4132'),
  title: 'Emma',
  author: ObjectId('6b0c411a183792f14e1c412d'),
  year: 1815,
  genre: 'fiction',
  read: false,
  rating: null,
  tags: [],
  createdAt: ISODate('2026-11-29T15:13:30.900Z'),
  updatedAt: ISODate('2026-11-29T15:13:30.900Z'),
  __v: 0
}
The author is stored as an ObjectId reference not as a complete author document.Tags are stored as an array inside the book document.


db.authors.findOne():
{
  _id: ObjectId('6b0c411a183792f14e1c4132'),
  title: 'Emma',
  author: ObjectId('6b0c411a183792f14e1c412d'),
  year: 1815,
  genre: 'fiction',
  read: false,
  rating: null,
  tags: [],
  createdAt: ISODate('2026-11-29T15:13:30.900Z'),
  updatedAt: ISODate('2026-11-29T15:13:30.900Z'),
  __v: 0
}
readinglist> db.authors.findOne()
{
  _id: ObjectId('6b0c411a183792f14e1c412e'),
  name: 'J. R. R. Tolkien',
  born: 1892,
  createdAt: ISODate('2026-11-29T15:13:30.845Z'),
  updatedAt: ISODate('2026-11-29T15:13:30.845Z'),
  __v: 0
}
The author is stored in a separate collection with its own _id name birth year and timestamps

db.books.getIndexes():
[
  { v: 2, key: { _id: 1 }, name: '_id_' },
  {
    v: 2,
    key: { title: 1, author: 1 },
    name: 'title_1_author_1',
    unique: true,
    collation: {
      locale: 'en',
      caseLevel: false,
      caseFirst: 'off',
      strength: 2,
      numericOrdering: false,
      alternate: 'non-ignorable',
      maxVariable: 'punct',
      normalization: false,
      backwards: false,
      version: '57.1'
    }
  }
The title_1_author_1 index is a compound unique index.It prevents duplicate titles for the same author.Collation with strength 2 makes the comparison case-insensitive



Reasoning Questions:

1.MongoDB uses a Docker volume to store data.Restarting the container does not delete the data,but `docker compose down -v` removes it
2-`unique` creates a database index not a validator. Duplicate data produces error 11000, which my server returns as 409 Conflict
3-`findByIdAndUpdate()` does not run validators by default.I used `findById()` and `save()` to validate the complete document, including the relationship between rating and read status.
4-An invalid ObjectId returns 400.A valid ObjectId that does not exist returns 404.
5-I embedded tags because they belong to a book.I referenced authors because one author can have multiple books.
6-MongoDB does not automatically protect references. I check whether an author has books before deleting them. opulate retrieves the related author information using an additional query.If the referenced author is missing,populate returns null.
7-I use `.env` for configuration and exclude it from Git,`.env.example` provides example values for other users


Self-Study:

-Collation:Makes book title uniqueness case-insensitive
-Statistics: I used JavaScript to calculate statistics because the dataset is small.
-ObjectId:I used `isObjectIdOrHexString()`for stricter validation.
-Populate:Retrieves referenced author information.
-Lean:Returns plain objects without Mongoose document functionality
-Docker logs:`docker compose logs` displays container logs

Challenges:
1.Connecting MongoDB to the server
2.Working with author references
3.Implementing validation.
4.Filtering and pagination
5.Debugging server errors
6.Handling API errors.
7.Testing and documenting the project.