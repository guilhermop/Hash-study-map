// ─────────────────────────────────────────────
//  HashMap
// ─────────────────────────────────────────────

class HashMap {
  #loadFactor;
  #capacity;
  #buckets;
  #size;

  constructor(loadFactor = 0.75, initialCapacity = 16) {
    this.#loadFactor = loadFactor;
    this.#capacity   = initialCapacity;
    this.#buckets    = new Array(this.#capacity).fill(null);
    this.#size       = 0;
  }

  // ── Hashing ──────────────────────────────────

  hash(key) {
    const prime = 31;
    let code = 0;
    for (let i = 0; i < key.length; i++) {
      code = (prime * code + key.charCodeAt(i)) % this.#capacity;
    }
    return code;
  }

  // ── Core operations ──────────────────────────

  set(key, value) {
    const index = this.hash(key);
    let bucket = this.#buckets[index];

    if (!bucket) {
      // Empty slot → create a new linked-list chain
      this.#buckets[index] = [{ key, value }];
      this.#size++;
    } else {
      // Slot occupied → search chain for existing key
      const node = bucket.find(n => n.key === key);
      if (node) {
        node.value = value; // overwrite
      } else {
        bucket.push({ key, value }); // collision: append
        this.#size++;
      }
    }

    // Grow if load factor exceeded
    if (this.#size / this.#capacity > this.#loadFactor) {
      this.#resize();
    }
  }

  get(key) {
    const bucket = this.#buckets[this.hash(key)];
    if (!bucket) return null;
    const node = bucket.find(n => n.key === key);
    return node ? node.value : null;
  }

  has(key) {
    const bucket = this.#buckets[this.hash(key)];
    return bucket ? bucket.some(n => n.key === key) : false;
  }

  remove(key) {
    const index = this.hash(key);
    const bucket = this.#buckets[index];
    if (!bucket) return false;

    const nodeIndex = bucket.findIndex(n => n.key === key);
    if (nodeIndex === -1) return false;

    bucket.splice(nodeIndex, 1);
    if (bucket.length === 0) this.#buckets[index] = null;
    this.#size--;
    return true;
  }

  // ── Utility ──────────────────────────────────

  length() {
    return this.#size;
  }

  clear() {
    this.#buckets = new Array(this.#capacity).fill(null);
    this.#size = 0;
  }

  keys() {
    return this.entries().map(([k]) => k);
  }

  values() {
    return this.entries().map(([, v]) => v);
  }

  entries() {
    const result = [];
    for (const bucket of this.#buckets) {
      if (bucket) bucket.forEach(n => result.push([n.key, n.value]));
    }
    return result;
  }

  // ── Private helpers ──────────────────────────

  #resize() {
    const old = this.entries();
    this.#capacity *= 2;
    this.#buckets   = new Array(this.#capacity).fill(null);
    this.#size      = 0;
    for (const [key, value] of old) this.set(key, value);
  }

  // ── Debug info ───────────────────────────────

  get capacity() { return this.#capacity; }
  get loadLevel() { return (this.#size / this.#capacity).toFixed(4); }
}


// ─────────────────────────────────────────────
//  HashSet  (keys only, no values)
// ─────────────────────────────────────────────

class HashSet {
  #map;

  constructor(loadFactor = 0.75, initialCapacity = 16) {
    this.#map = new HashMap(loadFactor, initialCapacity);
  }

  add(key)    { this.#map.set(key, true); }
  has(key)    { return this.#map.has(key); }
  remove(key) { return this.#map.remove(key); }
  length()    { return this.#map.length(); }
  clear()     { this.#map.clear(); }
  keys()      { return this.#map.keys(); }
}


// ─────────────────────────────────────────────
//  Tests
// ─────────────────────────────────────────────

console.log('=== HashMap Tests ===\n');

const test = new HashMap();

// --- Fill to exactly the load factor ---
test.set('apple',     'red');
test.set('banana',    'yellow');
test.set('carrot',    'orange');
test.set('dog',       'brown');
test.set('elephant',  'gray');
test.set('frog',      'green');
test.set('grape',     'purple');
test.set('hat',       'black');
test.set('ice cream', 'white');
test.set('jacket',    'blue');
test.set('kite',      'pink');
test.set('lion',      'golden');

console.log(`After 12 entries  → length: ${test.length()}, capacity: ${test.capacity}, load: ${test.loadLevel}`);
// Expected: length 12, capacity 16, load ~0.75

// --- Overwrite existing keys (no new entries) ---
test.set('apple',  'green');   // overwrite
test.set('banana', 'brown');   // overwrite
console.log(`After 2 overwrites → length: ${test.length()}, capacity: ${test.capacity}  (unchanged)`);
console.log(`apple  → ${test.get('apple')}  (expected: green)`);
console.log(`banana → ${test.get('banana')} (expected: brown)`);

// --- Add 13th entry → triggers resize ---
test.set('moon', 'silver');
console.log(`\nAfter adding 'moon' → length: ${test.length()}, capacity: ${test.capacity}, load: ${test.loadLevel}`);
// Expected: capacity 32, load well below 0.75

// --- Overwrite after resize ---
test.set('moon', 'gold');
console.log(`moon   → ${test.get('moon')}  (expected: gold)`);

// --- get ---
console.log(`\n--- get ---`);
console.log(`get('carrot') → ${test.get('carrot')}  (expected: orange)`);
console.log(`get('xyz')    → ${test.get('xyz')}     (expected: null)`);

// --- has ---
console.log(`\n--- has ---`);
console.log(`has('lion')   → ${test.has('lion')}   (expected: true)`);
console.log(`has('xyz')    → ${test.has('xyz')}    (expected: false)`);

// --- remove ---
console.log(`\n--- remove ---`);
console.log(`remove('frog') → ${test.remove('frog')}  (expected: true)`);
console.log(`remove('xyz')  → ${test.remove('xyz')}   (expected: false)`);
console.log(`length after removal → ${test.length()}  (expected: 12)`);

// --- keys / values / entries ---
console.log(`\n--- keys ---`);
console.log(test.keys());

console.log(`\n--- values ---`);
console.log(test.values());

console.log(`\n--- entries ---`);
console.log(test.entries());

// --- clear ---
console.log(`\n--- clear ---`);
test.clear();
console.log(`length after clear → ${test.length()}  (expected: 0)`);
console.log(`keys after clear   →`, test.keys());

// ─────────────────────────────────────────────

console.log('\n=== HashSet Tests ===\n');

const set = new HashSet();
set.add('alpha');
set.add('beta');
set.add('gamma');
set.add('alpha');   // duplicate – no double entry

console.log(`length → ${set.length()}        (expected: 3)`);
console.log(`has('beta')  → ${set.has('beta')}   (expected: true)`);
console.log(`has('delta') → ${set.has('delta')}  (expected: false)`);
set.remove('beta');
console.log(`After remove('beta'), length → ${set.length()} (expected: 2)`);
console.log('keys →', set.keys());
