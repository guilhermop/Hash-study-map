# HashMap & HashSet — JavaScript

A HashMap and HashSet implementation from scratch in JavaScript, using **separate chaining** for collision handling and **dynamic resizing** when the load factor is exceeded.

## Features

- Custom hash function with modulo applied per iteration (prevents integer overflow)
- Collision handling via separate chaining (linked lists per bucket)
- Automatic resize — doubles capacity when load factor is exceeded
- `HashSet` class built on top of `HashMap`
- Zero external dependencies


