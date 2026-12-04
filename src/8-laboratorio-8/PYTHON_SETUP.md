# Python Virtual Environment Setup

## Overview
This lab uses Python packages (like `datasets`) which require a virtual environment on Debian/Ubuntu systems due to PEP 668 restrictions.

## Initial Setup

A virtual environment has been created at the project root: `/home/jorge/dev/ai-engineer-course/practices/venv`

### Activate the Virtual Environment

Before running any Python code or installing packages, activate the virtual environment:

```bash
cd ~/dev/ai-engineer-course/practices
source venv/bin/activate
```

You should see `(venv)` appear at the start of your terminal prompt, indicating the virtual environment is active.

## Installing Packages

With the virtual environment activated, install packages normally:

```bash
pip install datasets
pip install numpy pandas
# etc.
```

## Running Python Scripts

With the virtual environment activated, run Python scripts:

```bash
python index.ts  # or any Python script
python3 script.py
```

## Deactivating the Virtual Environment

When finished, deactivate the virtual environment:

```bash
deactivate
```

## Why This Is Necessary

Modern Debian/Ubuntu systems (Python 3.11+) prevent installing packages system-wide to avoid breaking system packages. Virtual environments isolate project dependencies, allowing safe package installation without system-wide changes.

**Error you would see without virtual environment:**
```
error: externally-managed-environment
× This environment is externally managed
```

## Troubleshooting

- **Virtual environment not found**: Ensure you're in `/home/jorge/dev/ai-engineer-course/practices` directory
- **pip: command not found**: Make sure the virtual environment is activated (look for `(venv)` in prompt)
- **Permission errors**: Never use `sudo` with pip inside the virtual environment

## Notes

- The `venv/` directory should not be committed to version control
- Consider adding `venv/` to `.gitignore` if not already present
- Each team member should run the activation command before working on this lab
