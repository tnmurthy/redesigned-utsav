import subprocess
import sys

def main():
    print("Running Next.js Build...")
    try:
        result = subprocess.run(
            ["npx.cmd", "next", "build"], 
            capture_output=True, 
            text=True,
            check=True
        )
        print("Build succeeded!")
        print(result.stdout)
    except subprocess.CalledProcessError as e:
        print("Build failed!")
        print("STDOUT:", e.stdout)
        print("STDERR:", e.stderr)
    except FileNotFoundError:
        print("npx.cmd not found. Trying npm.cmd run build...")
        try:
            result = subprocess.run(
                ["npm.cmd", "run", "build"], 
                capture_output=True, 
                text=True,
                check=True
            )
            print("Build succeeded!")
            print(result.stdout)
        except subprocess.CalledProcessError as e:
            print("Build failed!")
            print("STDOUT:", e.stdout)
            print("STDERR:", e.stderr)

if __name__ == "__main__":
    main()
