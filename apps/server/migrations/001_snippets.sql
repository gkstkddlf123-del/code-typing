-- 000 스펙: 코드 조각 표와 언어별 조각 (직접 작성한 짧은 수업 수준 코드)
CREATE TABLE snippets (
  id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  language TEXT NOT NULL CHECK (language IN ('python', 'c', 'java', 'javascript')),
  code TEXT NOT NULL CHECK (length(code) BETWEEN 10 AND 400 AND code !~ '\t' AND code !~ ' \n' AND code !~ ' $')
);

INSERT INTO snippets (language, code) VALUES
  ('python', $c$def add(a, b):
    return a + b

print(add(3, 5))$c$),
  ('python', $c$scores = [80, 92, 75]
total = sum(scores)
avg = total / len(scores)
print(f"avg: {avg:.1f}")$c$),
  ('python', $c$for i in range(1, 6):
    if i % 2 == 0:
        print(i, "even")
    else:
        print(i, "odd")$c$),
  ('python', $c$student = {"name": "kim", "age": 21}
for key, value in student.items():
    print(key, "=", value)$c$),
  ('python', $c$nums = [3, 1, 4, 1, 5]
squares = [n * n for n in nums if n > 1]
print(sorted(squares))$c$),
  ('python', $c$count = 0
while count < 3:
    count += 1
    print("count:", count)$c$),
  ('python', $c$def is_even(n):
    return n % 2 == 0

result = list(filter(is_even, [1, 2, 3, 4]))
print(result)$c$),
  ('python', $c$class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

p = Point(2, 3)
print(p.x + p.y)$c$),
  ('python', $c$try:
    value = int(input("num: "))
    print(10 / value)
except ZeroDivisionError:
    print("cannot divide by 0")$c$),
  ('python', $c$words = "a,b,c".split(",")
joined = "-".join(words)
print(joined.upper())$c$),
  ('python', $c$matrix = [[1, 2], [3, 4]]
for row in matrix:
    print(row[0] * row[1])$c$),
  ('c', $c$#include <stdio.h>

int main(void) {
    printf("Hello, C!\n");
    return 0;
}$c$),
  ('c', $c$int sum = 0;
for (int i = 1; i <= 10; i++) {
    sum += i;
}
printf("sum = %d\n", sum);$c$),
  ('c', $c$int max(int a, int b) {
    return (a > b) ? a : b;
}$c$),
  ('c', $c$int arr[5] = {4, 2, 7, 1, 9};
int n = sizeof(arr) / sizeof(arr[0]);
for (int i = 0; i < n; i++) {
    printf("%d ", arr[i]);
}$c$),
  ('c', $c$int x = 7;
if (x % 2 == 0) {
    printf("even\n");
} else {
    printf("odd\n");
}$c$),
  ('c', $c$int a = 3, b = 5;
int *p = &a;
*p = *p + b;
printf("%d\n", a);$c$),
  ('c', $c$char name[20];
scanf("%19s", name);
printf("Hi, %s!\n", name);$c$),
  ('c', $c$struct Point {
    int x;
    int y;
};
struct Point p = {1, 2};
printf("(%d, %d)\n", p.x, p.y);$c$),
  ('c', $c$int i = 0;
while (i < 3) {
    printf("i = %d\n", i);
    i++;
}$c$),
  ('c', $c$void swap(int *a, int *b) {
    int t = *a;
    *a = *b;
    *b = t;
}$c$),
  ('java', $c$public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, Java!");
    }
}$c$),
  ('java', $c$int sum = 0;
for (int i = 1; i <= 10; i++) {
    sum += i;
}
System.out.println("sum = " + sum);$c$),
  ('java', $c$int[] nums = {5, 3, 8};
int max = nums[0];
for (int n : nums) {
    if (n > max) max = n;
}$c$),
  ('java', $c$List<String> names = new ArrayList<>();
names.add("kim");
names.add("lee");
System.out.println(names.size());$c$),
  ('java', $c$public int square(int x) {
    return x * x;
}$c$),
  ('java', $c$Map<String, Integer> ages = new HashMap<>();
ages.put("kim", 21);
int age = ages.getOrDefault("lee", 0);$c$),
  ('java', $c$String s = "hello";
if (s.equals("hello") && s.length() > 3) {
    System.out.println(s.toUpperCase());
}$c$),
  ('java', $c$class Dog extends Animal {
    @Override
    void speak() {
        System.out.println("Woof");
    }
}$c$),
  ('java', $c$try {
    int r = 10 / 0;
} catch (ArithmeticException e) {
    System.out.println("error: " + e.getMessage());
}$c$),
  ('java', $c$Scanner sc = new Scanner(System.in);
int n = sc.nextInt();
System.out.printf("%d * 2 = %d%n", n, n * 2);$c$),
  ('javascript', $c$const add = (a, b) => a + b;
console.log(add(2, 3));$c$),
  ('javascript', $c$const nums = [1, 2, 3, 4];
const doubled = nums.map((n) => n * 2);
console.log(doubled.join(", "));$c$),
  ('javascript', $c$const user = { name: "kim", age: 21 };
const { name, age } = user;
console.log(`${name} is ${age}`);$c$),
  ('javascript', $c$for (let i = 0; i < 3; i++) {
    if (i === 1) continue;
    console.log(i);
}$c$),
  ('javascript', $c$function greet(name = "guest") {
    return "Hello, " + name + "!";
}$c$),
  ('javascript', $c$const evens = [1, 2, 3, 4, 5].filter((n) => n % 2 === 0);
const total = evens.reduce((sum, n) => sum + n, 0);
console.log(total);$c$),
  ('javascript', $c$async function load() {
    const res = await fetch("/api/data");
    const data = await res.json();
    return data;
}$c$),
  ('javascript', $c$const btn = document.querySelector("#save");
btn.addEventListener("click", () => {
    alert("saved!");
});$c$),
  ('javascript', $c$class Counter {
    constructor() { this.count = 0; }
    up() { return ++this.count; }
}$c$),
  ('javascript', $c$const items = ["a", "b"];
const copy = [...items, "c"];
console.log(copy.length > 2 ? "ok" : "no");$c$);
