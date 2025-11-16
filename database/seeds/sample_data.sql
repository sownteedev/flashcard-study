USE smartcards;

-- Sample user (password: 123456)
INSERT INTO users (username, email, password_hash) VALUES
('demo', 'demo@example.com', '$2a$10$XQcZLPZHqKGvZ1OXhRs9D.L3K.9m0x9yNvT3T3W9WKwZyGc8ZJ4Eu'),
('student', 'student@example.com', '$2a$10$XQcZLPZHqKGvZ1OXhRs9D.L3K.9m0x9yNvT3T3W9WKwZyGc8ZJ4Eu');

-- Sample decks
INSERT INTO decks (user_id, name, description, category, is_public, color) VALUES
(1, 'English Vocabulary', 'Common English words and phrases', 'Language', TRUE, '#3B82F6'),
(1, 'JavaScript Basics', 'Fundamental JavaScript concepts', 'Programming', TRUE, '#F59E0B'),
(1, 'Math Formulas', 'Important mathematical formulas', 'Math', FALSE, '#10B981'),
(2, 'Spanish Words', 'Basic Spanish vocabulary', 'Language', TRUE, '#EF4444');

-- Sample cards for English Vocabulary deck
INSERT INTO cards (deck_id, front, back, hint) VALUES
(1, 'Serendipity', 'The occurrence of events by chance in a happy way', 'A pleasant surprise'),
(1, 'Ephemeral', 'Lasting for a very short time', 'Think about mayflies'),
(1, 'Ubiquitous', 'Present everywhere', 'Like air or smartphones'),
(1, 'Eloquent', 'Fluent or persuasive in speaking or writing', 'A great public speaker'),
(1, 'Pragmatic', 'Dealing with things sensibly and realistically', 'Practical approach');

-- Sample cards for JavaScript Basics deck
INSERT INTO cards (deck_id, front, back, hint) VALUES
(2, 'What is a closure?', 'A function that has access to variables in its outer scope, even after the outer function has returned', 'Function + lexical environment'),
(2, 'What is hoisting?', 'JavaScript mechanism where variables and function declarations are moved to the top of their scope before code execution', 'var gets hoisted'),
(2, 'What is "this" keyword?', 'A keyword that refers to the object it belongs to', 'Context dependent'),
(2, 'What is a Promise?', 'An object representing the eventual completion or failure of an asynchronous operation', 'async/await uses this'),
(2, 'What is event bubbling?', 'When an event happens on an element, it first runs handlers on it, then on its parent, then all the way up', 'Bottom to top');

-- Sample cards for Math Formulas deck
INSERT INTO cards (deck_id, front, back) VALUES
(3, 'Pythagorean Theorem', 'a² + b² = c²'),
(3, 'Quadratic Formula', 'x = (-b ± √(b²-4ac)) / 2a'),
(3, 'Area of Circle', 'A = πr²'),
(3, 'Volume of Sphere', 'V = (4/3)πr³'),
(3, 'Binomial Theorem', '(a+b)ⁿ = Σ(n choose k)aⁿ⁻ᵏbᵏ');

-- Sample tags
INSERT INTO tags (name) VALUES
('beginner'),
('advanced'),
('vocabulary'),
('grammar'),
('programming'),
('web-development'),
('mathematics'),
('geometry'),
('algebra'),
('language-learning');

-- Link tags to decks
INSERT INTO deck_tags (deck_id, tag_id) VALUES
(1, 1), (1, 3), (1, 10), -- English Vocabulary
(2, 1), (2, 5), (2, 6), -- JavaScript Basics
(3, 7), (3, 9); -- Math Formulas

-- Initialize user stats
INSERT INTO user_stats (user_id) VALUES (1), (2);

