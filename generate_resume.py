import pathlib
p = pathlib.Path(r"简历/index.html")
p.write_text("test", encoding="utf-8")
print("done")
