# Generates labs/datasets/soc-week1-extended.csv - fully synthetic.
# IPs use RFC 5737 documentation ranges (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24) and RFC 1918 internal ranges.
import csv, random, datetime as dt, os
random.seed(7)
OUT = os.path.join(os.path.dirname(__file__), "../../labs/datasets/soc-week1-extended.csv")
F = ["timestamp","host","user","src_ip","event_id","action","logon_type","process","parent_process","command_line"]
users = ["alice","bob","carol","dave","erin","frank","grace","heidi","ivan","judy","mallory","oscar"]
hosts = ["lab-win-01","lab-win-02","lab-win-03","lab-win-04"]
rows = []
day = dt.datetime(2026,11,30)
def t(h,m,s=0): return (day+dt.timedelta(hours=h,minutes=m,seconds=s)).strftime("%Y-%m-%dT%H:%M:%S")
# normal workday logons and benign processes
for u_i,u in enumerate(users[:8]):
    ip = f"10.0.1.{20+u_i}"; host = hosts[u_i % 4]
    for k in range(random.randint(6,10)):
        h = random.randint(8,17); m = random.randint(0,59)
        rows.append([t(h,m), host, u, ip, 4624, "success", random.choice([2,3,3,11]), "", "", ""])
    for k in range(random.randint(3,6)):
        h = random.randint(8,17); m = random.randint(0,59)
        p = random.choice([("chrome.exe","explorer.exe","\"C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe\""),("outlook.exe","explorer.exe","\"C:\\Program Files\\Microsoft Office\\root\\Office16\\OUTLOOK.EXE\""),("excel.exe","explorer.exe","\"C:\\Program Files\\Microsoft Office\\root\\Office16\\EXCEL.EXE\" report.xlsx")])
        rows.append([t(h,m), host, u, "", 4688, "process", "", p[0], p[1], p[2]])
# occasional typos (benign failures)
for u in ["bob","grace"]:
    h=random.randint(9,15); m=random.randint(0,50)
    rows.append([t(h,m), "lab-win-02", u, "10.0.1.30", 4625, "failure", 2, "", "", ""])
    rows.append([t(h,m+1), "lab-win-02", u, "10.0.1.30", 4625, "failure", 2, "", "", ""])
    rows.append([t(h,m+2), "lab-win-02", u, "10.0.1.30", 4624, "success", 2, "", "", ""])
# service account with expired password (benign noise) at 02:00
for s in range(3): rows.append([t(2,0,s*20), "lab-srv-01", "svc_backup", "10.0.5.20", 4625, "failure", 5, "", "", ""])
# admin deployment script using encoded powershell (benign true positive candidate)
rows.append([t(7,30), "lab-win-01", "it_deploy", "", 4688, "process", "", "powershell.exe", "ccmexec.exe", "powershell.exe -NoProfile -enc VwByAGkAdABlAC0ATwB1AHQAcAB1AHQAIAAnAGkAbgB2AGUAbgB0AG8AcgB5ACcA"])
# password spray from 203.0.113.50 against 12 users, 10:00-10:06
spray_ip="203.0.113.50"
for i,u in enumerate(users):
    rows.append([t(10, i//2, (i%2)*30), random.choice(hosts), u, spray_ip, 4625, "failure", 3, "", "", ""])
# success as erin
rows.append([t(10,7), "lab-win-03", "erin", spray_ip, 4624, "success", 3, "", "", ""])
# post-logon activity on lab-win-03
rows.append([t(10,12), "lab-win-03", "erin", "", 4688, "process", "", "powershell.exe", "cmd.exe", "powershell.exe -nop -w hidden -enc SQBFAFgAIAAoACcAaABlAGwAbABvACcAKQA="])
rows.append([t(10,13), "lab-win-03", "erin", "", 4688, "process", "", "whoami.exe", "powershell.exe", "whoami /all"])
rows.append([t(10,14), "lab-win-03", "erin", "", 4688, "process", "", "net.exe", "powershell.exe", "net group \"domain admins\" /domain"])
rows.append([t(10,20), "lab-win-03", "erin", "", 4688, "process", "", "schtasks.exe", "powershell.exe", "schtasks /create /tn \"UpdaterTask\" /tr \"C:\\Users\\Public\\upd.ps1\" /sc onlogon"])
rows.sort(key=lambda r:r[0])
with open(OUT,"w",newline="") as f:
    w=csv.writer(f); w.writerow(F); w.writerows(rows)
print(len(rows),"rows ->",OUT)
