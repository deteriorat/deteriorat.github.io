---
title: 怎么编写makefile
date: 2023-04-22T07:14:48.000Z
tags: 编译原理
---

# 怎么编写makefile

**makefile是什么，为什么要makefile？**

make命令会自动智能地根据当前的文件修改的情况来确定哪些文件需要重编译，从而自己编译所需要的文件和链接目标程序。

**实例：**

```makefile
edit : main.o kbd.o command.o display.o /
       insert.o search.o files.o utils.o
        cc -o edit main.o kbd.o command.o display.o /
                   insert.o search.o files.o utils.o

main.o : main.c defs.h
        cc -c main.c
kbd.o : kbd.c defs.h command.h
        cc -c kbd.c
command.o : command.c defs.h command.h
        cc -c command.c
display.o : display.c defs.h buffer.h
        cc -c display.c
insert.o : insert.c defs.h buffer.h
        cc -c insert.c
search.o : search.c defs.h buffer.h
        cc -c search.c
files.o : files.c defs.h buffer.h command.h
        cc -c files.c
utils.o : utils.c defs.h
        cc -c utils.c
clean :
        rm edit main.o kbd.o command.o display.o /
           insert.o search.o files.o utils.o

```

makefile中，目标文件（target）包含：

执行文件edit和中间目标文件（\*.o），

依赖文件（prerequisites）就是冒号后面的那些 .c 文件和 .h文件。

每一个 .o 文件都有一组依赖文件，而这些 .o 文件又是执行文件 edit 的依赖文件。依赖关系的实质上就是说明了目标文件是由哪些文件生成的，换言之，目标文件是哪些文件更新的。
在定义好依赖关系后，后续的那一行定义了如何生成目标文件的\***操作系统命令，一定要以一个Tab键作为开头。记住，make并不管命令是怎么工作的，他只管执行所定义的命令**。make会比较targets文件和prerequisites文件的修改日期，如果prerequisites文件的日期要比targets文件的日期要新，或者target不存在的话，那么，make就会执行后续定义的命令。

```makefile
helloworld : main.o hello.o
	gcc -o helloworld main.o hello.o
main.o : main.cc
	gcc -c main.cc
hello.o : helloworld.hh helloworld.cc
	gcc -c helloworld.cc -I ../data/workspace/myshixun/src/step4/include 
```
