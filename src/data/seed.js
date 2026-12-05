import { today, addDays } from '../lib/dates.js';

// id, course, title, prompt, answer, dueIn (days), lastDays (days ago), strength, interval (days)
const C = (id, course, title, prompt, answer, dueIn, lastDays, strength, interval) =>
  ({ id, course, title, prompt, answer, dueIn, lastDays, strength, interval });

export const SEED = [
  C('os-deadlock', 'Operating Systems', 'Deadlock', 'What is a deadlock, and which four conditions must hold for it to happen?', 'Processes wait on each other forever. It needs mutual exclusion, hold and wait, no preemption and circular wait.', -2, 6, 55, 4),
  C('os-paging', 'Operating Systems', 'Paging', 'What is paging and why do operating systems use it?', 'Memory is split into fixed-size pages mapped to frames. It avoids external fragmentation and lets a process use non-contiguous memory.', -1, 5, 60, 4),
  C('os-scheduling', 'Operating Systems', 'Scheduling', 'How does round-robin scheduling work?', 'Each process gets a fixed time slice in turn. If it is not finished, it goes to the back of the queue.', 0, 4, 70, 4),
  C('db-normalization', 'Databases', 'Normalization', 'What problem does normalization solve?', 'It removes redundancy and update, insert and delete anomalies by splitting tables using functional dependencies.', -1, 5, 50, 4),
  C('db-transactions', 'Databases', 'Transactions', 'What do the ACID properties guarantee?', 'Atomicity, Consistency, Isolation and Durability: a transaction is all-or-nothing, keeps the rules valid, runs safely beside others and survives crashes.', 0, 4, 65, 4),
  C('db-indexing', 'Databases', 'Indexing', 'Why does an index make queries faster?', 'It keeps keys in a sorted structure such as a B-tree, so the database finds rows without scanning the whole table.', 0, 4, 60, 4),
  C('net-routing', 'Networks', 'Routing', 'What is the job of a routing table?', 'It maps destination networks to a next hop, so each packet is forwarded along a path toward its destination.', -3, 7, 40, 4),
  C('net-tcp', 'Networks', 'TCP', 'How does the TCP three-way handshake work?', 'The client sends SYN, the server replies SYN-ACK, and the client sends ACK. Then the connection is open.', 0, 4, 62, 4),
  C('os-semaphores', 'Operating Systems', 'Semaphores', 'What is a semaphore used for?', 'A counter that controls access to shared resources. Wait decreases it and may block; signal increases it and may wake a process.', 1, 3, 78, 4),
  C('db-joins', 'Databases', 'Joins', 'What is the difference between an inner join and a left join?', 'An inner join keeps only matching rows. A left join keeps every row from the left table and fills missing matches with nulls.', 1, 3, 75, 4),
  C('net-dns', 'Networks', 'DNS', 'What does DNS do?', 'It translates domain names into IP addresses by asking a chain of name servers.', 2, 2, 82, 4),
  C('net-subnetting', 'Networks', 'Subnetting', 'Why do networks use subnetting?', 'It splits a large network into smaller ones, which cuts broadcast traffic and makes addressing and security easier to manage.', 3, 1, 88, 4),
  C('os-replacement', 'Operating Systems', 'Page replacement', 'What does a page replacement algorithm decide?', 'Which page to remove from memory when a new page must be loaded and no frame is free, for example FIFO or LRU.', 4, 0, 90, 4),
  C('db-er', 'Databases', 'ER diagrams', 'What does an ER diagram show?', 'The entities in a system, their attributes and the relationships between them, before tables are designed.', 5, 0, 90, 5),
  C('net-udp', 'Networks', 'UDP', 'How is UDP different from TCP?', 'UDP is connectionless and does not guarantee delivery or order, so it is faster and used for streaming and games.', 6, 0, 92, 6),
];

export function buildSeed() {
  const t = today();
  return SEED.map((c) => ({
    id: c.id, course: c.course, title: c.title, prompt: c.prompt, answer: c.answer,
    due: addDays(t, c.dueIn), lastReviewed: addDays(t, -c.lastDays),
    strength: c.strength, interval: c.interval, history: [],
  }));
}
