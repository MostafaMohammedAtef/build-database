# Build Database

JavaScript implementation workspace for the [Build a Database from Scratch](https://shipthatcode.com/courses/build-database) course.

The repository starts with a SQL tokenizer and provides incremental exercises for building database concepts lesson by lesson.

## Requirements

- Git
- Node.js 20 or newer
- A Bash-compatible shell for the local test runner

## Running the Tests

Run all available tests:

```sh
./run_tests.sh
```

Run only a specific lesson. The runner accepts either a one- or two-digit lesson number:

```sh
./run_tests.sh 1
./run_tests.sh 01
./run_tests.sh 34
```

On Windows, run the commands in WSL or Git Bash.

## Formatting

JavaScript uses Allman brace style and is formatted on save in VS Code. Run `npm run format` to format the project files from the command line.

## Project Structure

- `main.js` - the JavaScript program executed for each test.
- `run_tests.sh` - runs public tests and compares their output with the expected results.
- `tests/` - lesson-specific input (`*.in`) and expected output (`*.out`) files.
- `.shipthatcode.json` - course, language, entry-point, and lesson metadata.

## Lesson Workflow

1. Implement the current lesson in `main.js`.
2. Run the matching lesson tests locally.
3. Commit the working implementation.
4. Use the course page to submit and grade the repository.

Some exercises build on earlier work, while others accept the same input for a different lesson-specific output format. Read the current lesson instructions before changing `main.js`.
