# Sample Logs

Test files for Cyber Black Box. Upload them on the **Evidence Collection** page and click **Analyze**.

| File | What it contains | Expected result |
| --- | --- | --- |
| `attack_brute_force.log` | Windows security events: 48 failed RDP logins from one IP, a successful admin login, a new admin account, and a cleared audit log | **Security Attack** (Brute Force) |
| `system_crash.log` | Linux server logs: disk I/O errors, an out-of-memory kill, PostgreSQL crash loop, and the filesystem going read-only | **System Failure** |

All hostnames, users and IPs are made up for testing.
