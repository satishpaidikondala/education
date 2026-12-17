import type { CoreCsProblem } from '../types';

export const PROBLEMS_DBMS_OOPS: CoreCsProblem[] = [
  // =====================================================================
  // PILLAR 1: OOPs (Week 1) — Foundation -> Core -> Interview / Advanced
  // =====================================================================
  {
    problem_id: 'core-oops-fnd-01',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Foundation',
    benchmark_source_style: 'OOP Foundations Concept & Trace',
    topic: 'Class vs Object, Constructors, this & super',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'A Class is a zero-memory blueprint; `new` allocates the Object on the Heap, invokes constructor chaining from parent (`super`) down, and binds `this`/`self` to that instance.',
    real_world_analogy:
      'Think of a Class as an architect’s house blueprint on paper (takes zero plot space) and each Object as an actual house built on its own plot of land (`Heap`) with a street address held on your contact card (`Stack` reference).',
    concept_explanation_md: `An **Object-Oriented** program models real entities by pairing **state (attributes/fields)** with **behavior (methods)** inside a single unit.

1. **Class vs Object Memory:** Loading a class only stores class metadata once. Every \`new Student()\` allocates a fresh object instance on the **Heap**; your local variable stores a reference pointer on the **Stack**.
2. **Constructors & Initialization Order:** Constructors initialize fields so an object never enters an invalid half-built state. When creating a subclass, the **parent constructor runs BEFORE the child constructor** via \`super()\`.
3. **\`this\` / \`self\` vs \`super\`:**
   - \`this\` (Java/C++) or \`self\` (Python) refers to the *current executing object*—essential when parameter names shadow instance attributes (\`this.name = name\`).
   - \`super\` (Java/Python) accesses the *immediate superclass* constructor or overridden method.`,
    concept_diagram: `Stack Frame (main)             Heap Memory
+------------------+           +-------------------------------+
| s1 = 0x7A10 -----|---------> | Student Instance @ 0x7A10     |
+------------------+           |   name = "Ananya"             |
| s2 = 0x7B40 -----|---+       |   cgpa = 8.9                  |
+------------------+   |       +-------------------------------+
                       |       +-------------------------------+
                       +-----> | Student Instance @ 0x7B40     |
                               |   name = "Rohan"              |
                               |   cgpa = 9.1                  |
                               +-------------------------------+
Notice: mutating s1.cgpa NEVER changes s2.cgpa (separate Heap allocations).`,
    key_terms: [
      {
        term: 'Class vs Instance',
        definition: 'Class = compile-time template; Instance/Object = runtime Heap allocation created from that template.',
      },
      {
        term: 'Constructor Chaining (super)',
        definition: 'Subclass constructor delegates base-field setup to its parent constructor before running child setup.',
      },
      {
        term: 'Reference Aliasing Trap',
        definition: 'Assigning `s2 = s1` copies the Heap address, NOT the object—both variables then point to the same Heap instance.',
      },
    ],
    worked_example_md: `Suppose \`class User\` prints \`"User"\` in its constructor, and \`class Student extends User\` calls \`super("Ananya")\` first and then prints \`"Student"\`.
- Step 1: \`new Student()\` allocates Heap memory for all \`User\` + \`Student\` fields.
- Step 2: \`Student\` constructor enters and immediately calls \`super()\`, so \`"User"\` runs and initializes parent state.
- Step 3: Control returns to \`Student\` constructor body, printing \`"Student"\`. Output order is ALWAYS **Parent -> Child**.`,
    common_mistakes: [
      'Confusing `Student s2 = s1` (copying reference pointer) with creating a deep copy of the object.',
      'Forgetting that defining a custom parameterized constructor suppresses the compiler’s automatic zero-arg default constructor in Java/C++.',
    ],
    lmn_summary_md:
      '- Objects live on the **Heap**; local references live on the **Stack**.\n- Constructor execution always runs **Base (`super()`) -> Derived**.\n- Use `this`/`self` to resolve shadowed parameter names on the current object.',
    schema_seed_id: null,
    prompt_text:
      'In Java/Python/C++, suppose `Person` has a constructor printing `"P"` and subclass `Engineer` has a constructor invoking `super()` before printing `"E"`. When executing `Engineer e = new Engineer();` (or `e = Engineer()`), what executes and where do instance fields live?',
    starter_payload: {
      options: [
        'Prints "E" then "P"; instance fields live on the CPU Stack.',
        'Prints "P" then "E"; instance fields live in Heap memory with `e` holding a reference/pointer.',
        'Only "E" prints because child constructors replace parent constructors completely.',
        'Compile-time error because parent classes cannot have constructors.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Parent construction (`super`) always runs before child body finishes, and objects are allocated on the Heap.',
        'Correct: Base constructor (`P`) completes first so inherited invariants exist before `E` runs, with instance data allocated on the Heap.',
        'Incorrect: Inherited base fields must still be initialized via `super()`.',
        'Incorrect: Base classes routinely define constructors invoked through `super()`.',
      ],
    },
    hints: [
      'Think: Can a child class safely use parent fields before the parent initializes them?',
      '`super()` runs at the start of the child constructor, printing "P" before "E".',
      'Objects created with `new` are stored on the Heap, while local variable `e` sits on the Stack.',
    ],
    approaches: {
      naive: {
        title: 'Duplicate Parent Fields in Child',
        summary: 'Re-initializing parent fields manually without `super()` causes drift.',
        code: `class Engineer(Person):\n    def __init__(self, name):\n        self.name = name # Skips Person validation`,
      },
      optimal: {
        title: 'Explicit super() Constructor Chaining',
        summary: 'Delegates shared initialization to Parent before Child fields.',
        code: `class Engineer(Person):\n    def __init__(self, name, stack):\n        super().__init__(name)\n        self.stack = stack`,
      },
    },
    company_tags: ['TCS NQT', 'Cognizant GenC', 'Wipro', 'Accenture'],
    interview_followup:
      'What happens in Java/C++ when a Parent class only defines a parameterized constructor `Person(String name)` and the Child constructor omits `super(...)`?',
  },
  {
    problem_id: 'core-w1-oops-02',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Foundation',
    benchmark_source_style: 'Encapsulation & Invariant Lab',
    topic: 'Encapsulation & Domain Invariant Guard',
    difficulty: 'Easy',
    sandbox_type: 'judge0_oops',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Encapsulation hides raw fields (`_balance`) and exposes validated behavior (`deposit`, `withdraw`) so invalid states like negative balances are impossible.',
    real_world_analogy:
      'Think of an ATM: you cannot open the cash vault and grab notes directly (`wallet.balance -= 500`); you must use the keypad interface (`withdraw(500)`) which verifies your PIN and balance rules first.',
    concept_explanation_md: `Many beginners confuse **Encapsulation** with merely wrapping every field in trivial \`getX() / setX()\` pairs. True encapsulation enforces **class invariants**—business rules that must ALWAYS stay true.

1. Keep raw mutable state **private / protected** (\`_balance\`).
2. Expose meaningful **intent methods** (\`deposit(amount)\`, \`withdraw(amount)\`) rather than arbitrary setters.
3. Validate boundary conditions inside every mutation method (reject zero, negative, or overdraft values) before mutating state.`,
    concept_diagram: `Caller ---> withdraw(-50)  ---> [ Guard: amount <= 0? ] --YES--> Return False (State unchanged)
Caller ---> withdraw(300)  ---> [ Guard: > _balance? ]   --YES--> Return False (Overdraft blocked)
Caller ---> withdraw(30)   ---> [ Guards Pass ]        ---------> _balance -= 30, Return True`,
    key_terms: [
      {
        term: 'Class Invariant',
        definition: 'A condition guaranteed to hold throughout an object’s lifetime (e.g. `_balance >= 0`).',
      },
      {
        term: 'Access Modifiers',
        definition: 'Keywords (`private`, `protected`, `public`) or Python naming conventions (`_x`, `__x`) limiting direct external mutation.',
      },
    ],
    worked_example_md: `- Start with \`WalletAccount(100)\` -> \`_balance = 100\`.
- \`deposit(50)\`: \`50 > 0\` -> \`_balance = 150\`, returns \`True\`.
- \`withdraw(200)\`: \`200 > 150\` -> rejected! \`_balance\` stays \`150\`, returns \`False\`.
- \`withdraw(30)\`: valid -> \`_balance = 120\`, returns \`True\`.`,
    common_mistakes: [
      'Forgetting to reject `amount <= 0` in `deposit()` or `withdraw()` (withdrawing `-500` would silently ADD money!).',
      'Returning `None` instead of explicit `bool` (`True`/`False`).',
    ],
    lmn_summary_md:
      '- Reject negative/zero amounts cleanly in both `deposit` and `withdraw`.\n- Keep `_balance` private (`self._balance`) to prevent external corruption.',
    schema_seed_id: null,
    prompt_text:
      'Implement `WalletAccount(initial_balance)` with `deposit(amount) -> bool`, `withdraw(amount) -> bool` (returning False if `amount <= 0` or `amount > balance`), and `get_balance() -> int`.',
    starter_payload: {
      code: {
        python: `class WalletAccount:
    def __init__(self, initial_balance: int):
        self._balance = max(0, initial_balance)

    def deposit(self, amount: int) -> bool:
        # TODO: reject <= 0, otherwise add to _balance and return True
        pass

    def withdraw(self, amount: int) -> bool:
        # TODO: reject <= 0 or insufficient funds, otherwise subtract and return True
        pass

    def get_balance(self) -> int:
        return self._balance
`,
        java: `class WalletAccount {
    private int balance;

    public WalletAccount(int initialBalance) {
        this.balance = Math.max(0, initialBalance);
    }

    public boolean deposit(int amount) {
        // TODO: reject <= 0, otherwise add to balance and return true
        return false;
    }

    public boolean withdraw(int amount) {
        // TODO: reject <= 0 or amount > balance, otherwise subtract and return true
        return false;
    }

    public int getBalance() {
        return balance;
    }
}
`,
        cpp: `class WalletAccount {
    int balance;
public:
    explicit WalletAccount(int initialBalance) : balance(initialBalance > 0 ? initialBalance : 0) {}

    bool deposit(int amount) {
        // TODO: reject <= 0, otherwise add to balance and return true
        return false;
    }

    bool withdraw(int amount) {
        // TODO: reject <= 0 or amount > balance, otherwise subtract and return true
        return false;
    }

    int getBalance() const {
        return balance;
    }
};
`,
      },
    },
    validation_payload: {
      oopsExpectedOutput: 'True|False|True|120',
      oopsLanguageHarness: {
        python: `
acc = WalletAccount(100)
d1 = acc.deposit(50)
w1 = acc.withdraw(200)
w2 = acc.withdraw(30)
assert acc.withdraw(-10) is False, "Negative withdraw must return False"
print(f"{d1}|{w1}|{w2}|{acc.get_balance()}")
`,
        java: `
public class Main {
    static String fmt(boolean b) { return b ? "True" : "False"; }
    public static void main(String[] args) {
        WalletAccount acc = new WalletAccount(100);
        boolean d1 = acc.deposit(50);
        boolean w1 = acc.withdraw(200);
        boolean w2 = acc.withdraw(30);
        if (acc.withdraw(-10)) throw new AssertionError("Negative withdraw must return false");
        System.out.println(fmt(d1) + "|" + fmt(w1) + "|" + fmt(w2) + "|" + acc.getBalance());
    }
}
`,
        cpp: `
#include <cassert>
#include <iostream>
int main() {
    WalletAccount acc(100);
    bool d1 = acc.deposit(50);
    bool w1 = acc.withdraw(200);
    bool w2 = acc.withdraw(30);
    assert(!acc.withdraw(-10));
    auto fmt = [](bool b) { return b ? "True" : "False"; };
    std::cout << fmt(d1) << "|" << fmt(w1) << "|" << fmt(w2) << "|" << acc.getBalance() << "\\n";
    return 0;
}
`,
      },
    },
    hints: [
      'Check `if amount <= 0: return False` in both deposit and withdraw.',
      'In withdraw, also verify `if amount > self._balance: return False`.',
      'Mutate `self._balance` only after guard checks pass, then return True.',
    ],
    approaches: {
      naive: {
        title: 'Public Balance Field',
        summary: 'Callers can directly assign `acc.balance = -500`.',
        code: `acc.balance -= 500 # Corrupts domain invariant`,
      },
      optimal: {
        title: 'Encapsulated Domain Invariant',
        summary: 'All mutations flow through boundary-checked methods.',
        code: `if amount <= 0 or amount > self._balance: return False`,
      },
    },
    company_tags: ['Accenture', 'Infosys', 'Cognizant'],
    interview_followup: 'Why should bank/ledger balances prefer integer paise/cents over IEEE-754 floats?',
  },
  {
    problem_id: 'core-oops-fnd-02',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Foundation',
    benchmark_source_style: 'Abstraction Architecture Drill',
    topic: 'Abstraction: Abstract Class vs Interface',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Use an Abstract Class for partial implementation + shared state ("is-a" base); use an Interface for pure capability contracts ("can-do") implemented by unrelated classes.',
    real_world_analogy:
      'A `USB-C` socket standard is an **Interface** (laptops, phones, and SSDs all implement it without sharing ancestry). A `BankAccount` base with shared ledger logging and an abstract `calculate_interest()` method is an **Abstract Class**.',
    concept_explanation_md: `**Abstraction** hides internal implementation details while exposing a clear contract to callers.

| Feature | Abstract Class | Interface |
| :--- | :--- | :--- |
| **Relationship** | Strong \`is-a\` hierarchy (\`SavingsAccount extends BankAccount\`) | Capability \`can-do\` contract (\`Invoice implements Printable\`) |
| **State / Fields** | Can hold mutable instance fields + constructors | Constants / static methods only (no per-object instance fields) |
| **Multiple Inheritance** | Class can extend **only 1** class (Java/C#; multi in C++/Python) | Class can implement **many** interfaces cleanly |
| **Method Bodies** | Mix of concrete shared helpers + abstract methods | Primarily abstract contracts (plus static/default helpers) |`,
    concept_diagram: `Interface (Capability)             Abstract Class (Shared Base)
+-----------------------+          +------------------------------+
| <<interface>>         |          | <<abstract>>                 |
| PaymentGateway        |          | BaseReportGenerator          |
| + pay(amount): Receipt|          | - generatedAt: Timestamp     |
+-----------------------+          | + exportHeader(): void       |
      ^          ^                 | + buildBody(): string (abs)  |
      |          |                 +------------------------------+
Razorpay      Stripe                        ^
                                    MonthlyPdfReport`,
    key_terms: [
      {
        term: 'Pure Virtual / Abstract Method',
        definition: 'A method declared without a body (`= 0` in C++, `abstract` in Java, `@abstractmethod` in Python) forcing concrete subclasses to implement it.',
      },
      {
        term: 'Program to an Interface',
        definition: 'Writing service code against contracts (`PaymentGateway`) rather than concrete vendor SDKs so swapping implementations requires minimal changes.',
      },
    ],
    worked_example_md: `Suppose you are designing \`AlertSender\`, \`PdfDocument\`, and \`DatabaseBackup\` that must all be **retryable** across the network (\`Retryable.maxRetries()\`), even though they share zero common fields or inheritance tree.
- Making \`Retryable\` a base class would force unrelated hierarchies into a single rigid parent.
- Making \`Retryable\` an **Interface** lets \`AlertSender\` and \`DatabaseBackup\` keep their own parent classes while sharing the \`Retryable\` contract.`,
    common_mistakes: [
      'Saying "Abstraction and Encapsulation are the same thing": Encapsulation bundles & protects internal state; Abstraction exposes a simplified external contract.',
      'Assuming you can instantiate an Abstract Class directly (`new AbstractClass()` fails at compile time).',
    ],
    lmn_summary_md:
      '- **Abstract Class:** Share constructors, protected fields, and partial code across closely related subclasses.\n- **Interface:** Define cross-cutting behavioral contracts across unrelated classes (supports multiple implementations).',
    schema_seed_id: null,
    prompt_text:
      'An application has completely unrelated classes (`Invoice`, `ServerHealthLog`, `UserBadge`) that all need a `serializeToJson()` capability, alongside a hierarchy of closely related shapes (`Circle`, `Rectangle`) that share a `color` field and validation constructor. Which design is cleanest?',
    starter_payload: {
      options: [
        'Use an Interface `JsonSerializable` for the unrelated classes, and an Abstract Class `Shape` for `Circle`/`Rectangle`.',
        'Use an Abstract Class `JsonSerializable` and force every class to inherit it via single inheritance.',
        'Put all classes in one giant concrete class with boolean flags.',
        'Interfaces can hold constructors and mutable instance fields, so use interfaces for shared mutable state too.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 0,
      scenarioExplanations: [
        'Correct: Interfaces model cross-cutting `can-do` capabilities across unrelated types, while Abstract Classes share state (`color`) and constructors across an `is-a` family.',
        'Incorrect: Java/C# single class inheritance would prevent `Invoice` or `UserBadge` from extending their true domain base class.',
        'Incorrect: Violates SRP and OOP modularity completely.',
        'Incorrect: Interfaces do not carry mutable per-instance fields or constructors.',
      ],
    },
    hints: [
      'Look at the two needs separately: unrelated capabilities vs shared `color` instance state.',
      'Unrelated classes implementing a shared contract = Interface.',
      'Closely related classes sharing a field (`color`) and constructor = Abstract Class.',
    ],
    approaches: {
      naive: {
        title: 'Rigid Single-Class Hierarchy',
        summary: 'Forces unrelated domain classes under a single artificial parent.',
        code: `class Invoice extends JsonHelper { ... } // Blocks extending Document!`,
      },
      optimal: {
        title: 'Interface for Capability + Abstract Base for Shared State',
        summary: 'Combines interface flexibility with shared abstract base reuse.',
        code: `interface JsonSerializable { String serializeToJson(); }\nabstract class Shape { protected String color; abstract double area(); }`,
      },
    },
    company_tags: ['Infosys', 'Accenture', 'Wipro', 'TCS Digital'],
    interview_followup:
      'Since Java 8 added `default` methods to interfaces, why do abstract classes still matter?',
  },
  {
    problem_id: 'core-oops-core-01',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Core',
    benchmark_source_style: 'Inheritance & Language Runtime Internals',
    topic: 'Inheritance Types & Solving the Diamond Problem',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Multiple inheritance causes the Diamond Problem (`D -> B, C -> A`); C++ resolves duplicate `A` subobjects with `virtual` base inheritance, Python uses C3 MRO, and Java forbids multi-class inheritance.',
    real_world_analogy:
      'Imagine two managers (`B` and `C`) both get instructions from Director `A` and pass separate copies to intern `D`. Unless there is a clear chain-of-command (`MRO` / single shared `virtual` copy of `A`), intern `D` has two conflicting copies of `A`’s desk!',
    concept_explanation_md: `**Inheritance** lets a child class reuse and specialize behavior from a parent class. Five common forms exist: Single, Multilevel (\`C -> B -> A\`), Hierarchical (\`B, C -> A\`), Multiple (\`D -> B, C\`), and Hybrid.

### Why the Diamond Problem Happens
When both \`B\` and \`C\` inherit from \`A\`, and \`D\` inherits from both \`B\` and \`C\`:
1. In C++ without \`virtual\`, object \`D\` stores **two separate copies** of \`A\`'s member variables—calling \`d.id\` is a compile error (*request for member is ambiguous*).
2. **C++ Fix:** Inherit \`class B : virtual public A\` and \`class C : virtual public A\` so \`D\` shares a single \`A\` subobject.
3. **Python Fix (C3 Linearization MRO):** Python computes a deterministic left-to-right, depth-first-preserving-order **Method Resolution Order** (\`D.mro() = [D, B, C, A, object]\`).
4. **Java Fix:** Disallows extending two classes (\`extends\`), and if two interfaces define the same \`default\` method, the implementing class MUST override it explicitly via \`B.super.method()\`.`,
    concept_diagram: `         [ Class A (x) ]
          /           \\
  (virtual)           (virtual)
        v               v
   [ Class B ]     [ Class C ]
         \\             /
          v           v
           [ Class D ]  --> Only 1 shared copy of A!
Python MRO(D): D -> B -> C -> A -> object`,
    key_terms: [
      {
        term: 'Virtual Base Class (C++)',
        definition: 'Ensures only one shared instance of an indirect base class exists when inherited via multiple paths.',
      },
      {
        term: 'C3 Linearization (MRO)',
        definition: 'Python’s algorithm producing a deterministic inheritance lookup list (`cls.__mro__`) preserving local precedence and monotonicity.',
      },
    ],
    worked_example_md: `In Python:
\`\`\`python
class A:
    def who(self): return "A"
class B(A):
    def who(self): return "B"
class C(A):
    def who(self): return "C"
class D(B, C):
    pass
\`\`\`
Calling \`D().who()\` inspects \`D.__mro__\` -> \`(D, B, C, A, object)\`. It finds \`B.who\` first and returns \`"B"\`—never skipping \`C\`'s super chain if \`super()\` is used cooperatively.`,
    common_mistakes: [
      'Using deep 5-level inheritance just to reuse helper utilities (prefer Composition "has-a" instead!).',
      'Thinking Java 8 interfaces cause the exact same data duplication as C++ non-virtual inheritance—interfaces hold no mutable instance state, and conflicting default methods are a forced compile-time override.',
    ],
    lmn_summary_md:
      '- **C++:** `virtual public Base` merges duplicate grandparent subobjects in diamond hierarchies.\n- **Python:** C3 Linearization MRO (`__mro__`) + cooperative `super()`.\n- **Java:** Single class inheritance + explicit `InterfaceName.super.fn()` on default clashes.',
    schema_seed_id: null,
    prompt_text:
      'In C++, `class B : public A {}; class C : public A {}; class D : public B, public C {};`. If `A` has member `int id;`, why does `D d; d.id = 10;` fail to compile, and what fixes it cleanly?',
    starter_payload: {
      options: [
        'It fails because `D` has two ambiguous copies of `A::id`; fix by having `B` and `C` inherit virtually (`virtual public A`).',
        'It fails because constructors in `D` cannot be private; fix by making `id` static.',
        'C++ automatically resolves `D` to `C::id` using MRO left-to-right.',
        'It compiles fine unless `A` has a virtual destructor.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 0,
      scenarioExplanations: [
        'Correct: Non-virtual diamond inheritance embeds both `B::A` and `C::A`. Virtual base inheritance merges them into one shared `A` subobject.',
        'Incorrect: Making `id` static turns it into a global class variable shared across all instances, not a per-object fix.',
        'Incorrect: Python uses MRO (`C3`), not C++; C++ rejects ambiguous unqualified member lookup at compile time.',
        'Incorrect: Member ambiguity occurs regardless of destructors.',
      ],
    },
    hints: [
      'Draw the object layout of `D`: without `virtual`, both `B` and `C` carry their own full copy of `A`.',
      'The compiler cannot guess whether `d.id` means `d.B::id` or `d.C::id`.',
      'Adding `virtual public A` to both `B` and `C` instructs the compiler to share one `A` subobject.',
    ],
    approaches: {
      naive: {
        title: 'Duplicated Non-Virtual Base',
        summary: 'Creates two copies of `A` inside `D` and compiler ambiguity.',
        code: `class B : public A {};\nclass C : public A {};`,
      },
      optimal: {
        title: 'Virtual Base Inheritance',
        summary: 'Shares a single grandparent subobject cleanly.',
        code: `class B : virtual public A {};\nclass C : virtual public A {};`,
      },
    },
    company_tags: ['Qualcomm', 'TCS Digital', 'Oracle', 'Cisco'],
    interview_followup:
      'In Python cooperative multiple inheritance (`D(B, C)`), why does `B` calling `super().fn()` actually invoke `C.fn()` before `A.fn()`?',
  },
  {
    problem_id: 'core-oops-core-02',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Core',
    benchmark_source_style: 'Runtime Polymorphism & Dynamic Dispatch Lab',
    topic: 'Overloading vs Overriding & Dynamic Shape Dispatch',
    difficulty: 'Moderate',
    sandbox_type: 'judge0_oops',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Overloading resolves at compile time by parameter signature; Overriding resolves at runtime via dynamic dispatch on the actual object type (`vtable`).',
    real_world_analogy:
      'Pressing `Play` on a universal remote sends the same command (`play()`) regardless of whether the plugged-in device is a `MusicPlayer`, `VideoPlayer`, or `PodcastApp`—each object performs its own overridden behavior dynamically.',
    concept_explanation_md: `**Polymorphism** ("many forms") lets the exact same method call execute different behavior depending on context:

1. **Compile-Time Polymorphism (Method Overloading):** Multiple methods share the same name inside one class with *different parameter types/counts* (e.g., \`add(int, int)\` vs \`add(double, double)\`). Resolved before execution. *(Note: Python achieves flexible parameters via default args / \`@singledispatch\`).*
2. **Runtime Polymorphism (Method Overriding):** A subclass redefines a parent method with the **same signature**. At runtime, a reference typed as the parent (\`Shape s\`) inspects the actual heap instance (\`Rectangle\`, \`Square\`, \`Triangle\`) and dispatches dynamically!`,
    concept_diagram: `shapes = [Rectangle(4, 5), Square(6), Triangle(10, 4)]
   for s in shapes:
       total += s.area()   # Uniform loop! Zero "if isinstance(...)" checks!
                  |
                  +--> Rectangle.area() -> 20
                  +--> Square.area()    -> 36
                  +--> Triangle.area()  -> 20`,
    key_terms: [
      {
        term: 'Static Dispatch (Early Binding)',
        definition: 'Compiler picks exact function target at compile time (Overloading, C++ non-virtual methods).',
      },
      {
        term: 'Dynamic Dispatch (Late Binding)',
        definition: 'Runtime inspects object vtable/class to invoke the overridden subclass method.',
      },
    ],
    worked_example_md: `- \`Rectangle(4, 5).area()\` = \`4 * 5 = 20.0\`
- \`Square(6).area()\` = \`6 * 6 = 36.0\`
- \`Triangle(10, 4).area()\` = \`0.5 * 10 * 4 = 20.0\`
- Calling \`sum_areas(shapes)\` sums \`s.area()\` across any \`Shape\` list uniformly without \`if/elif\` type switches.`,
    common_mistakes: [
      'Trying to overload methods solely by return type in Java/C++ (parameter list MUST differ!).',
      'Writing `if isinstance(shape, Rectangle): ...` inside `sum_areas()` instead of trusting `shape.area()` polymorphic dispatch.',
    ],
    lmn_summary_md:
      '- **Overloading:** Same class, same name, different parameter list (compile time).\n- **Overriding:** Child redefines Parent method with same signature (runtime dynamic dispatch).',
    schema_seed_id: null,
    prompt_text:
      'Implement `Shape.area() -> float`, subclasses `Rectangle(width, height)`, `Square(side)`, `Triangle(base, height)` (`0.5 * base * height`), and `sum_areas(shapes: list[Shape]) -> int` returning the integer sum via polymorphic `shape.area()` dispatch (zero `isinstance` branching).',
    starter_payload: {
      code: {
        python: `class Shape:
    def area(self) -> float:
        raise NotImplementedError

class Rectangle(Shape):
    def __init__(self, width: float, height: float):
        self.width = width
        self.height = height

    def area(self) -> float:
        # TODO: return width * height
        pass

class Square(Shape):
    def __init__(self, side: float):
        self.side = side

    def area(self) -> float:
        # TODO: return side * side
        pass

class Triangle(Shape):
    def __init__(self, base: float, height: float):
        self.base = base
        self.height = height

    def area(self) -> float:
        # TODO: return 0.5 * base * height
        pass

def sum_areas(shapes: list[Shape]) -> int:
    # TODO: sum int/float s.area() polymorphically and return int(...)
    pass
`,
        java: `import java.util.List;

abstract class Shape {
    public abstract double area();
}

class Rectangle extends Shape {
    private final double width, height;
    public Rectangle(double width, double height) { this.width = width; this.height = height; }
    public double area() {
        // TODO: return width * height
        return 0;
    }
}

class Square extends Shape {
    private final double side;
    public Square(double side) { this.side = side; }
    public double area() {
        // TODO: return side * side
        return 0;
    }
}

class Triangle extends Shape {
    private final double base, height;
    public Triangle(double base, double height) { this.base = base; this.height = height; }
    public double area() {
        // TODO: return 0.5 * base * height
        return 0;
    }
}

class ShapeCalculator {
    public static int sumAreas(List<Shape> shapes) {
        // TODO: sum s.area() polymorphically and cast to int
        return 0;
    }
}
`,
        cpp: `#include <vector>

struct Shape {
    virtual double area() const = 0;
    virtual ~Shape() = default;
};

struct Rectangle : Shape {
    double width, height;
    Rectangle(double w, double h) : width(w), height(h) {}
    double area() const override {
        // TODO: return width * height
        return 0;
    }
};

struct Square : Shape {
    double side;
    explicit Square(double s) : side(s) {}
    double area() const override {
        // TODO: return side * side
        return 0;
    }
};

struct Triangle : Shape {
    double base, height;
    Triangle(double b, double h) : base(b), height(h) {}
    double area() const override {
        // TODO: return 0.5 * base * height
        return 0;
    }
};

inline int sum_areas(const std::vector<const Shape*>& shapes) {
    // TODO: sum s->area() polymorphically and return static_cast<int>(total)
    return 0;
}
`,
      },
    },
    validation_payload: {
      oopsExpectedOutput: '20|36|91',
      oopsLanguageHarness: {
        python: `
class _CustomRhombus(Shape):
    def area(self) -> float:
        return 15.0

r = int(Rectangle(4, 5).area())
s = int(Square(6).area())
total = sum_areas([Rectangle(4, 5), Square(6), Triangle(10, 4), _CustomRhombus()])
print(f"{r}|{s}|{total}")
`,
        java: `
import java.util.Arrays;
public class Main {
    public static void main(String[] args) {
        Shape rhombus = new Shape() {
            public double area() { return 15.0; }
        };
        int r = (int) new Rectangle(4, 5).area();
        int s = (int) new Square(6).area();
        int total = ShapeCalculator.sumAreas(Arrays.asList(
            new Rectangle(4, 5), new Square(6), new Triangle(10, 4), rhombus
        ));
        System.out.println(r + "|" + s + "|" + total);
    }
}
`,
        cpp: `
#include <iostream>
struct _CustomRhombus : Shape {
    double area() const override { return 15.0; }
};
int main() {
    Rectangle rect(4, 5);
    Square sq(6);
    Triangle tri(10, 4);
    _CustomRhombus rh;
    int r = static_cast<int>(rect.area());
    int s = static_cast<int>(sq.area());
    int total = sum_areas({&rect, &sq, &tri, &rh});
    std::cout << r << "|" << s << "|" << total << "\\n";
    return 0;
}
`,
      },
    },
    hints: [
      'Override `area(self)` cleanly on `Rectangle`, `Square`, and `Triangle`.',
      'Inside `sum_areas(shapes)`, loop `for s in shapes: total += s.area()` and return `int(total)`.',
      'Remember `Triangle` area is `0.5 * self.base * self.height`.',
    ],
    approaches: {
      naive: {
        title: 'Procedural Type Checking',
        summary: 'Requires editing `sum_areas` every time a new `Shape` is introduced.',
        code: `if isinstance(s, Rectangle): total += s.width * s.height`,
      },
      optimal: {
        title: 'Dynamic Polymorphic Dispatch',
        summary: 'New shapes (like `_CustomRhombus`) work automatically with zero changes.',
        code: `return int(sum(s.area() for s in shapes))`,
      },
    },
    company_tags: ['TCS Digital', 'Accenture', 'Infosys SE', 'Cognizant'],
    interview_followup:
      'In Java/C++, why is overriding a `static` or `private` method impossible (or hidden as static binding)?',
  },
  {
    problem_id: 'core-w1-oops-01',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Core',
    benchmark_source_style: 'SOLID / Design Pattern Lab',
    topic: 'Open/Closed Principle Notification Refactor',
    difficulty: 'Moderate',
    sandbox_type: 'judge0_oops',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Open/Closed Principle: open for extension via new polymorphic subclasses (`SlackChannel`), closed for modifying tested coordinator logic (`NotificationService`).',
    real_world_analogy:
      'A power strip doesn’t get rewired inside every time you buy a new appliance; as long as an appliance implements the 3-pin plug contract, you just plug it in.',
    concept_explanation_md: `The **Open/Closed Principle (OCP — the "O" in SOLID)** prevents fragile codebases where adding one feature forces edits across dozens of \`if/else\` or \`switch\` blocks.

1. Define an abstract **Channel Contract** (\`NotificationChannel.send(msg)\`).
2. Keep high-level orchestrator \`NotificationService.dispatch(channel, msg)\` simple—it ONLY calls \`channel.send(msg)\`.
3. Tomorrow when Slack, WhatsApp, or Push arrives, you add a *new file/subclass* without risking regressions inside \`NotificationService\`.`,
    concept_diagram: `                    <<abstract>>
                 NotificationChannel
                 + send(msg): str
                  /       |        \\
       EmailChannel  SmsChannel  _SlackChannel
           ^
           |
NotificationService.dispatch(channel, msg) ---> calls channel.send(msg)`,
    key_terms: [
      {
        term: 'Strategy Pattern',
        definition: 'Behavioral pattern encapsulating interchangeable algorithms/channels behind one common interface.',
      },
      {
        term: 'Dependency Inversion (DIP)',
        definition: 'NotificationService depends on the abstract `NotificationChannel`, never on concrete vendor SDKs.',
      },
    ],
    worked_example_md: `- \`svc.dispatch(EmailChannel(), "Offer")\` -> \`"EMAIL:Offer"\`
- \`svc.dispatch(SmsChannel(), "OTP")\` -> \`"SMS:OTP"\`
- Hidden test defines \`_SlackChannel(NotificationChannel)\` -> \`svc.dispatch(_SlackChannel(), "Ping")\` succeeds with \`"SLACK:Ping"\` even though \`NotificationService\` never heard of Slack!`,
    common_mistakes: [
      'Checking `if isinstance(channel, EmailChannel)` inside `NotificationService.dispatch()`—that breaks OCP and fails unknown subclasses like `_SlackChannel`.',
    ],
    lmn_summary_md:
      '- Inherit `NotificationChannel` in `EmailChannel` and `SmsChannel`.\n- Dispatch directly via `channel.send(message)` inside `NotificationService`.',
    schema_seed_id: null,
    prompt_text:
      'Implement polymorphic channel classes (`EmailChannel`, `SmsChannel`) and `NotificationService.dispatch(channel, msg)` without hardcoding if/elif branches inside `dispatch`. Return `"EMAIL:" + msg` or `"SMS:" + msg`.',
    starter_payload: {
      code: {
        python: `class NotificationChannel:
    def send(self, message: str) -> str:
        raise NotImplementedError

class EmailChannel(NotificationChannel):
    def send(self, message: str) -> str:
        # TODO: return "EMAIL:" + message
        pass

class SmsChannel(NotificationChannel):
    def send(self, message: str) -> str:
        # TODO: return "SMS:" + message
        pass

class NotificationService:
    def dispatch(self, channel: NotificationChannel, message: str) -> str:
        # TODO: dispatch polymorphically via channel.send(message)
        pass
`,
        java: `interface NotificationChannel {
    String send(String message);
}

class EmailChannel implements NotificationChannel {
    public String send(String message) {
        // TODO: return "EMAIL:" + message
        return "";
    }
}

class SmsChannel implements NotificationChannel {
    public String send(String message) {
        // TODO: return "SMS:" + message
        return "";
    }
}

class NotificationService {
    public String dispatch(NotificationChannel channel, String message) {
        // TODO: dispatch polymorphically via channel.send(message)
        return "";
    }
}
`,
        cpp: `#include <string>
using namespace std;

struct NotificationChannel {
    virtual string send(const string& msg) const = 0;
    virtual ~NotificationChannel() = default;
};

struct EmailChannel : NotificationChannel {
    string send(const string& msg) const override {
        // TODO: return "EMAIL:" + msg
        return "";
    }
};

struct SmsChannel : NotificationChannel {
    string send(const string& msg) const override {
        // TODO: return "SMS:" + msg
        return "";
    }
};

struct NotificationService {
    string dispatch(const NotificationChannel& ch, const string& msg) const {
        // TODO: dispatch polymorphically via ch.send(msg)
        return "";
    }
};
`,
      },
    },
    validation_payload: {
      oopsExpectedOutput: 'EMAIL:Offer|SMS:OTP|SLACK:Ping',
      oopsLanguageHarness: {
        python: `
class _SlackChannel(NotificationChannel):
    def send(self, message: str) -> str:
        return "SLACK:" + message

svc = NotificationService()
assert isinstance(EmailChannel(), NotificationChannel), "EmailChannel must inherit NotificationChannel"
assert isinstance(SmsChannel(), NotificationChannel), "SmsChannel must inherit NotificationChannel"
r1 = svc.dispatch(EmailChannel(), "Offer")
r2 = svc.dispatch(SmsChannel(), "OTP")
r3 = svc.dispatch(_SlackChannel(), "Ping")
print(f"{r1}|{r2}|{r3}")
`,
        java: `
public class Main {
    public static void main(String[] args) {
        NotificationChannel slack = msg -> "SLACK:" + msg;
        NotificationService svc = new NotificationService();
        System.out.println(
            svc.dispatch(new EmailChannel(), "Offer") + "|" +
            svc.dispatch(new SmsChannel(), "OTP") + "|" +
            svc.dispatch(slack, "Ping")
        );
    }
}
`,
        cpp: `
#include <iostream>
struct _SlackChannel : NotificationChannel {
    string send(const string& msg) const override { return "SLACK:" + msg; }
};
int main() {
    NotificationService svc;
    EmailChannel em;
    SmsChannel sm;
    _SlackChannel sl;
    std::cout << svc.dispatch(em, "Offer") << "|"
              << svc.dispatch(sm, "OTP") << "|"
              << svc.dispatch(sl, "Ping") << "\\n";
    return 0;
}
`,
      },
    },
    hints: [
      'Both EmailChannel and SmsChannel should inherit NotificationChannel and override send().',
      'NotificationService.dispatch() should simply call channel.send(message) without checking isinstance().',
      'Return f"EMAIL:{message}" in EmailChannel and f"SMS:{message}" in SmsChannel.',
    ],
    approaches: {
      naive: {
        title: 'Rigid if/elif Switch (Violates OCP)',
        summary: 'Every new channel requires editing NotificationService directly.',
        code: `def dispatch(kind, msg):\n    if kind == "email": return "EMAIL:" + msg\n    elif kind == "sms": return "SMS:" + msg`,
      },
      optimal: {
        title: 'Polymorphic Strategy Dispatch (OCP Compliant)',
        summary: 'Any new subclass works seamlessly without modifying NotificationService.',
        code: `class NotificationService:\n    def dispatch(self, ch, msg):\n        return ch.send(msg)`,
      },
    },
    company_tags: ['Amazon', 'TCS Digital', 'Infosys SP'],
    interview_followup:
      'How does Dependency Inversion pair with OCP when injecting mock gateways in unit tests?',
  },
  {
    problem_id: 'core-oops-adv-01',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'SOLID Principles & Design Critique',
    topic: 'SOLID Complete Matrix, LSP Trap & Composition Over Inheritance',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Liskov Substitution fails whenever a child overrides a parent invariant (e.g., `Square` coupling width & height breaks `Rectangle.setWidth`); favor Composition ("has-a") over fragile inheritance.',
    real_world_analogy:
      'In geometry a Square *is* a Rectangle, but in mutable software, a toaster (`has-a HeatingElement`) shouldn’t inherit from `Microwave` just to reuse a timer—otherwise callers expect defrosting!',
    concept_explanation_md: `The **5 SOLID Principles** keep Object-Oriented backends maintainable as teams grow:

- **S (Single Responsibility):** One class, one cohesive responsibility (separate \`OrderValidator\` from \`SqlOrderRepository\`).
- **O (Open/Closed):** Extend behavior via polymorphism/plugins instead of rewriting tested \`if/else\` ladders.
- **L (Liskov Substitution — Interview Favorite):** Any subtype \`S\` must seamlessly replace base \`T\` without breaking caller post-conditions!
  - *Classic Trap:* Caller holds \`Rectangle r\`, sets \`r.setWidth(5); r.setHeight(4)\`, and asserts \`r.area() == 20\`. Passing a mutable \`Square\` silently resets width to 4 -> \`area == 16\` (broken contract!).
- **I (Interface Segregation):** Split bloated interfaces (\`Machine.print + scan + fax\`) so simple printers aren’t forced to throw \`UnsupportedOperationException\` on \`fax()\`.
- **D (Dependency Inversion):** High-level business logic receives abstractions via constructor injection instead of hardcoding \`new MySqlDatabase()\`.`,
    concept_diagram: `LSP Violation:                     Composition Fix (Clean):
Rectangle (setWidth, setHeight)    Shape (abstract area())
     ^                              /            \\
     | (breaks area invariant!)  Rectangle      Square
   Square                         (w, h)        (side)`,
    key_terms: [
      {
        term: 'Liskov Substitution Principle (LSP)',
        definition: 'Subclasses cannot violate behavioral contracts, weaken post-conditions, or throw unexpected exceptions promised by the base class.',
      },
      {
        term: 'Composition Over Inheritance',
        definition: 'Assembling behavior from injected component objects ("has-a") instead of rigid compile-time inheritance trees.',
      },
    ],
    worked_example_md: `Suppose \`class OrderService\` internally executes \`this.repo = new PostgresOrderRepo()\`. Every unit test now tries to connect to a real PostgreSQL instance (violates **DIP**), AND \`WorkerInterface\` forces \`RobotWorker.eat()\` to throw \`NotImplementedError\` (violates **ISP**).
Refactoring to \`OrderService(OrderRepository repo)\` constructor injection + segregated \`Workable\` / \`Feedable\` interfaces solves both cleanly.`,
    common_mistakes: [
      'Using inheritance solely to share 2 helper lines when there is no behavioral substitutability.',
      'Confusing ISP (fat interface for clients) with SRP (class having multiple reasons to change).',
    ],
    lmn_summary_md:
      '- Test LSP: If passing subclass `S` to code written for `Base` breaks assertions -> violate LSP.\n- Prefer Composition (`Car` has-a `EngineStrategy`) when swapping runtime behavior.',
    schema_seed_id: null,
    prompt_text:
      'A `void resize(Rectangle r)` helper sets `r.setWidth(5); r.setHeight(4); assert(r.area() == 20);`. Passing an instance of subclass `Square` fails the assertion because `setHeight(4)` also overwrites width to `4`. Which SOLID principle is violated, and how do you fix it?',
    starter_payload: {
      options: [
        'Liskov Substitution Principle (LSP); stop subclassing mutable `Rectangle` from `Square` and have both implement a shared `Shape` abstraction.',
        'Single Responsibility Principle (SRP); combine `Rectangle` and `Square` into one class.',
        'Interface Segregation Principle (ISP); remove the `area()` method.',
        'Open/Closed Principle (OCP); add `if (r instanceof Square)` inside `resize()`.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 0,
      scenarioExplanations: [
        'Correct: `Square` broke the behavioral contract callers expect from `Rectangle`; separating them under `Shape` preserves LSP cleanly.',
        'Incorrect: Merging them creates worse branching; separate immutable/role classes under `Shape` is the fix.',
        'Incorrect: ISP concerns splitting fat interfaces; `area()` is cohesive.',
        'Incorrect: Adding `instanceof` checks inside `resize()` explicitly violates OCP too!',
      ],
    },
    hints: [
      'Notice a subclass (`Square`) broke a valid assertion on its parent type (`Rectangle`).',
      'Which letter of SOLID specifically states subtypes must be safely substitutable for base types?',
      'LSP! Model both `Rectangle` and `Square` as independent siblings under `Shape`.',
    ],
    approaches: {
      naive: {
        title: 'Square extends Mutable Rectangle',
        summary: 'Overriding `setHeight` corrupts width assumptions silently.',
        code: `class Square extends Rectangle { void setHeight(int h) { this.w = this.h = h; } }`,
      },
      optimal: {
        title: 'Shared Shape Contract + Composition',
        summary: 'Sibling shapes honor `Shape.area()` with zero broken setter invariants.',
        code: `interface Shape { int area(); }\nclass Square implements Shape { ... }`,
      },
    },
    company_tags: ['Amazon', 'Flipkart', 'Atlassian', 'Infosys SP'],
    interview_followup:
      'Give a real-world example of preferring Composition over Inheritance in a payment or game character system.',
  },
  {
    problem_id: 'core-w1-oops-03',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Interview Concept Scenario',
    topic: 'C++ Vtable & Virtual Destructor Polymorphic Deletion',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: false,
    interview_hook:
      'Deleting a derived object through a non-virtual base pointer triggers Undefined Behavior and leaks derived resources; declare `virtual ~Base() = default;`.',
    real_world_analogy:
      'Think of demolishing a two-story building: if your demolition crew only checks the ground-floor blueprint (`Base*`) without checking the virtual dispatch manifest (`vtable`), they tear down the first floor while leaving second-floor wiring and tanks (`Derived`) abandoned.',
    concept_explanation_md: `In C++, any class containing a \`virtual\` function gets a hidden pointer (**\`vptr\`**) inside each object pointing to its class’s **Virtual Method Table (\`vtable\`)**.

1. When you store \`Base* ptr = new Derived();\` and execute \`delete ptr;\`, the compiler only knows the static type is \`Base*\`.
2. If \`~Base()\` is **NOT \`virtual\`**, deletion uses static binding—only \`~Base()\` runs, skipping \`~Derived()\` completely (**Undefined Behavior + memory/socket leak**!).
3. If \`virtual ~Base() = default;\` IS declared, \`delete ptr\` checks the runtime \`vtable\`, invokes **\`~Derived()\` first**, then automatically chains **\`~Base()\`**.`,
    concept_diagram: `Base* ptr = new Derived();
delete ptr;
  |-- Non-virtual ~Base(): Static bind -> ONLY ~Base() runs -> Derived leaks!
  |-- Virtual ~Base():     vtable lookup -> ~Derived() runs -> ~Base() runs (Clean!)`,
    key_terms: [
      {
        term: 'vptr & vtable',
        definition: 'Per-object hidden pointer (`vptr`) referencing a per-class table of function pointers (`vtable`) enabling C++ dynamic dispatch.',
      },
      {
        term: 'Destructor Execution Order',
        definition: 'Exact opposite of constructors: Derived destructor cleans up child fields first, then Base destructor cleans up parent fields.',
      },
    ],
    worked_example_md: `Suppose \`Derived\` opens a file handle or allocates \`int* buf = new int[1000]\` cleaned up in \`~Derived() { delete[] buf; }\`.
Executing \`Base* p = new Derived(); delete p;\` WITHOUT \`virtual ~Base()\` leaks all 1000 ints on every allocation cycle.`,
    common_mistakes: [
      'Assuming C++ cleans up `Derived` automatically just like Java GC—C++ requires explicit `virtual ~Base()` on any polymorphic base class.',
    ],
    lmn_summary_md:
      '- Always declare `virtual ~Base() = default;` on polymorphic base classes.\n- Note: Java handles cleanup via GC (`vtable` dispatch still applies to instance methods).',
    schema_seed_id: null,
    prompt_text:
      'In C++, `Base* ptr = new Derived(); delete ptr;` runs. If `~Base()` is NOT declared `virtual`, what happens?',
    starter_payload: {
      options: [
        'Only ~Derived() runs; ~Base() is skipped.',
        'Both ~Derived() and ~Base() run automatically.',
        'Only ~Base() is invoked (Undefined Behavior), leaking Derived members.',
        'The compiler emits a syntax error on `new Derived()`.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 2,
      scenarioExplanations: [
        'Incorrect: Base destructor runs without dynamic dispatch to Derived.',
        'Incorrect: Dynamic destructor dispatch requires `virtual ~Base()`.',
        'Correct: Non-virtual base destructors statically bind ~Base(), leaking Derived resources.',
        'Incorrect: Upcasting is valid syntax; the bug occurs at runtime `delete ptr`.',
      ],
    },
    hints: [
      'Think about static vs dynamic dispatch on `ptr` whose static type is `Base*`.',
      'Without `virtual`, the compiler resolves `delete ptr` purely from static type `Base*`.',
      'Derived destructor is skipped -> resource leak.',
    ],
    approaches: {
      naive: {
        title: 'Non-virtual Destructor',
        summary: 'Skips derived cleanup when deleting via base pointer.',
        code: `class Base { public: ~Base() {} };`,
      },
      optimal: {
        title: 'Virtual Destructor Contract',
        summary: 'Enables vtable lookup so ~Derived() runs before ~Base().',
        code: `class Base { public: virtual ~Base() = default; };`,
      },
    },
    company_tags: ['TCS Digital', 'Qualcomm', 'Infosys SP'],
    interview_followup: 'Why cannot constructors themselves be virtual in C++?',
  },
  {
    problem_id: 'core-oops-adv-02',
    week_number: 1,
    domain: 'OOPs',
    pillar_id: 'oops',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Dependency Inversion & Composition Lab',
    topic: 'Dependency Inversion & Composition Over Inheritance (Code Lab)',
    difficulty: 'Moderate',
    sandbox_type: 'judge0_oops',
    supported_dialects: ['sqlite'],
    show_side_by_side_diff: true,
    interview_hook:
      'Inject interchangeable `DiscountStrategy` components into `OrderCheckout` via constructor (**Composition + DIP**) instead of subclassing `PercentageOrder`, `FlatOrder`, etc.',
    real_world_analogy:
      'A coffee machine accepts any compatible pod (**Dependency Injection / Composition**) instead of welding separate machines permanently for espresso, latte, and mocha (**Class Explosion**).',
    concept_explanation_md: `Notice how combining **Composition ("has-a")** with **Dependency Inversion (DIP)** prevents inheritance explosion:
1. Instead of creating fragile subclasses (\`BlackFridayOrder extends Order\`, \`VipOrder extends Order\`), extract the varying rule into a small **\`DiscountStrategy\`** contract.
2. **\`OrderCheckout\`** holds a \`DiscountStrategy\` reference passed through its constructor (*Constructor Injection*).
3. Even swapping discounts at runtime or injecting mocks in unit tests takes 1 line with zero changes to \`OrderCheckout\`!`,
    concept_diagram: `OrderCheckout --(has-a / DIP)--> <<interface>> DiscountStrategy
                                    + apply(amount: int) -> int
                                      /                   \\
                         PercentageDiscount(10)      FlatDiscount(50)`,
    key_terms: [
      {
        term: 'Constructor Dependency Injection',
        definition: 'Passing abstract dependencies from caller into constructor rather than calling `new ConcreteClass()` internally.',
      },
      {
        term: 'Composition Over Inheritance',
        definition: 'Swapping behavior cleanly at runtime by composing strategy collaborators instead of rigid compile-time inheritance.',
      },
    ],
    worked_example_md: `- \`PercentageDiscount(10).apply(500)\` = \`500 - 50 = 450\` (integer floor \`amount - (amount * pct) // 100\`).
- \`FlatDiscount(75).apply(500)\` = \`max(0, 500 - 75) = 425\`.
- \`FlatDiscount(75).apply(40)\` = \`max(0, 40 - 75) = 0\` (never negative!).`,
    common_mistakes: [
      'Allowing `FlatDiscount` to return a negative total when `flat > amount` instead of clamping with `max(0, ...)`.',
      'Using float division `/` instead of integer division `//` for percentage discounts.',
    ],
    lmn_summary_md:
      '- Clamp `FlatDiscount` cleanly with `max(0, amount - self.flat)`.\n- `OrderCheckout.final_total(amount)` simply calls `self.strategy.apply(amount)`.',
    schema_seed_id: null,
    prompt_text:
      'Implement `DiscountStrategy.apply(amount: int) -> int`, `PercentageDiscount(pct: int)` (`amount - (amount * pct) // 100`), `FlatDiscount(flat: int)` (`max(0, amount - flat)`), and `OrderCheckout(strategy)` with `final_total(amount: int) -> int` delegating cleanly to `strategy.apply(amount)`.',
    starter_payload: {
      code: {
        python: `class DiscountStrategy:
    def apply(self, amount: int) -> int:
        raise NotImplementedError

class PercentageDiscount(DiscountStrategy):
    def __init__(self, pct: int):
        self.pct = pct

    def apply(self, amount: int) -> int:
        # TODO: return amount - (amount * self.pct) // 100
        pass

class FlatDiscount(DiscountStrategy):
    def __init__(self, flat: int):
        self.flat = flat

    def apply(self, amount: int) -> int:
        # TODO: return max(0, amount - self.flat)
        pass

class OrderCheckout:
    def __init__(self, strategy: DiscountStrategy):
        self.strategy = strategy

    def final_total(self, amount: int) -> int:
        # TODO: delegate to self.strategy.apply(amount)
        pass
`,
        java: `interface DiscountStrategy {
    int apply(int amount);
}

class PercentageDiscount implements DiscountStrategy {
    private final int pct;
    public PercentageDiscount(int pct) { this.pct = pct; }
    public int apply(int amount) {
        // TODO: return amount - (amount * pct) / 100
        return amount;
    }
}

class FlatDiscount implements DiscountStrategy {
    private final int flat;
    public FlatDiscount(int flat) { this.flat = flat; }
    public int apply(int amount) {
        // TODO: return Math.max(0, amount - flat)
        return amount;
    }
}

class OrderCheckout {
    private final DiscountStrategy strategy;
    public OrderCheckout(DiscountStrategy strategy) { this.strategy = strategy; }
    public int finalTotal(int amount) {
        // TODO: delegate to strategy.apply(amount)
        return 0;
    }
}
`,
        cpp: `#include <algorithm>
struct DiscountStrategy {
    virtual int apply(int amount) const = 0;
    virtual ~DiscountStrategy() = default;
};

struct PercentageDiscount : DiscountStrategy {
    int pct;
    explicit PercentageDiscount(int p) : pct(p) {}
    int apply(int amount) const override {
        // TODO: return amount - (amount * pct) / 100
        return amount;
    }
};

struct FlatDiscount : DiscountStrategy {
    int flat;
    explicit FlatDiscount(int f) : flat(f) {}
    int apply(int amount) const override {
        // TODO: return std::max(0, amount - flat)
        return amount;
    }
};

struct OrderCheckout {
    const DiscountStrategy& strategy;
    explicit OrderCheckout(const DiscountStrategy& s) : strategy(s) {}
    int final_total(int amount) const {
        // TODO: delegate to strategy.apply(amount)
        return 0;
    }
};
`,
      },
    },
    validation_payload: {
      oopsExpectedOutput: '450|425|0|300',
      oopsLanguageHarness: {
        python: `
class _VipBonus(DiscountStrategy):
    def apply(self, amount: int) -> int:
        return max(0, amount - 200)

p = OrderCheckout(PercentageDiscount(10)).final_total(500)
f1 = OrderCheckout(FlatDiscount(75)).final_total(500)
f2 = OrderCheckout(FlatDiscount(75)).final_total(40)
v = OrderCheckout(_VipBonus()).final_total(500)
print(f"{p}|{f1}|{f2}|{v}")
`,
        java: `
public class Main {
    public static void main(String[] args) {
        DiscountStrategy vip = amount -> Math.max(0, amount - 200);
        int p = new OrderCheckout(new PercentageDiscount(10)).finalTotal(500);
        int f1 = new OrderCheckout(new FlatDiscount(75)).finalTotal(500);
        int f2 = new OrderCheckout(new FlatDiscount(75)).finalTotal(40);
        int v = new OrderCheckout(vip).finalTotal(500);
        System.out.println(p + "|" + f1 + "|" + f2 + "|" + v);
    }
}
`,
        cpp: `
#include <iostream>
struct _VipBonus : DiscountStrategy {
    int apply(int amount) const override { return std::max(0, amount - 200); }
};
int main() {
    PercentageDiscount pd(10);
    FlatDiscount fd(75);
    _VipBonus vb;
    std::cout << OrderCheckout(pd).final_total(500) << "|"
              << OrderCheckout(fd).final_total(500) << "|"
              << OrderCheckout(fd).final_total(40) << "|"
              << OrderCheckout(vb).final_total(500) << "\\n";
    return 0;
}
`,
      },
    },
    hints: [
      'In `PercentageDiscount.apply`, subtract `(amount * self.pct) // 100` from `amount`.',
      'In `FlatDiscount.apply`, clamp floor cleanly with `max(0, amount - self.flat)`.',
      'In `OrderCheckout.final_total`, return `self.strategy.apply(amount)` without checking concrete strategy types.',
    ],
    approaches: {
      naive: {
        title: 'Inheritance Explosion per Promo',
        summary: 'Requires subclasses like `TenPercentOrder` and `FlatVipOrder` for every discount combo.',
        code: `class TenPercentOrder(Order): ...`,
      },
      optimal: {
        title: 'Constructor-Injected Strategy (DIP)',
        summary: 'Composes any `DiscountStrategy` cleanly without altering `OrderCheckout`.',
        code: `OrderCheckout(PercentageDiscount(10)).final_total(500)`,
      },
    },
    company_tags: ['Amazon', 'Flipkart', 'Atlassian', 'Infosys SP'],
    interview_followup:
      'How does Dependency Injection let you unit-test `OrderCheckout` or a payment service without touching external Stripe/Razorpay APIs?',
  },

  // =====================================================================
  // PILLAR 2: DBMS & SQL (Week 2) — Foundation -> Core -> Interview / Advanced
  // =====================================================================
  {
    problem_id: 'core-dbms-fnd-01',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Foundation',
    benchmark_source_style: 'ER Modeling & Keys Foundation',
    topic: 'ER Diagrams & Relational Keys (Super, Candidate, Primary, Foreign)',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      'Candidate Key = minimal Super Key (zero redundant attributes); Primary Key = chosen Candidate Key; Foreign Key enforces parent-child referential integrity; M:N ER links become a junction table.',
    real_world_analogy:
      'In college, `{roll_no, email}` is a **Super Key**, `{roll_no}` and `{email}` alone are **Candidate Keys** (minimal), `{roll_no}` is the **Primary Key** on your ID card, and `hostel_id` on your profile is a **Foreign Key** pointing to the Hostels table.',
    concept_explanation_md: `Before writing a single \`CREATE TABLE\` statement, engineers design **Entity-Relationship (ER)** models and identify **Keys**:

### 1. ER Diagram Building Blocks
- **Entity:** A real object table (\`Student\`, \`Course\`). **Weak Entity** cannot exist without an owner (\`OrderItem\` depends on \`Order\`).
- **Cardinality:**
  - \`1:1\` (User <-> Passport): FK on one side with \`UNIQUE\`.
  - \`1:N\` (Customer -> Orders): Place FK (\`customer_id\`) on the **\`N\` side** (\`Orders\`).
  - \`M:N\` (Students <-> Courses): MUST create a separate **Junction Table** (\`Enrollments(student_id, course_id)\`) holding two FKs!

### 2. Hierarchy of Relational Keys
- **Super Key:** Any column set uniquely identifying a row (even if extra columns are along for the ride, e.g. \`{student_id, name}\`).
- **Candidate Key:** A *minimal* Super Key—dropping ANY column causes duplicate collisions (\`{student_id}\`, \`{aadhaar_no}\`, \`{email}\`).
- **Primary Key (PK):** The ONE Candidate Key selected as main identifier (\`NOT NULL\`, \`UNIQUE\`). Remaining candidates are **Alternate Keys**.
- **Foreign Key (FK):** Column referencing a PK/Unique key in another (or same) table—blocks orphan child rows unless \`ON DELETE CASCADE\` / \`SET NULL\` is used.`,
    concept_diagram: `[Customer] 1 -------- N [Order] N -------- M [Product]
                             |
                             v  (Resolve M:N!)
             [order_items(order_id PK/FK, product_id PK/FK, qty)]`,
    key_terms: [
      {
        term: 'Super Key vs Candidate Key',
        definition: 'Every Candidate Key is a Super Key, but a Super Key with extra non-essential columns is NOT a Candidate Key.',
      },
      {
        term: 'Referential Integrity',
        definition: 'Foreign Key constraint guaranteeing a child FK value either matches an existing parent PK or is NULL.',
      },
    ],
    worked_example_md: `Given \`Employees(emp_id, pan_no, email, dept_id, salary)\` where \`emp_id\`, \`pan_no\`, and \`email\` are each globally unique:
- **Candidate Keys:** \`{emp_id}\`, \`{pan_no}\`, \`{email}\` (3 minimal keys).
- **Super Key (non-candidate):** \`{emp_id, salary}\` (extra attribute \`salary\`).
- **Primary Key:** \`emp_id\`; **Alternate Keys:** \`pan_no\`, \`email\`.
- **Foreign Key:** \`dept_id\` referencing \`Departments(dept_id)\`.`,
    common_mistakes: [
      'Calling `{emp_id, name}` a Candidate Key—removing `name` still leaves `emp_id` unique, so `{emp_id, name}` is only a Super Key!',
      'Trying to put an array column `course_ids = [1, 2, 3]` on `Students` instead of an `M:N` junction table.',
    ],
    lmn_summary_md:
      '- **Candidate Key** = Minimal Super Key (no subset is unique).\n- **1:N** places FK on the `N` table; **M:N** always requires a junction table.\n- PK can NEVER be `NULL`; FK ensures no orphaned child rows.',
    schema_seed_id: null,
    prompt_text:
      'Table `Users(user_id, email, phone, full_name)` guarantees `user_id` is unique, and `email` is also unique across all rows. Which statement about `{user_id, full_name}` and `M:N` relationships is completely accurate?',
    starter_payload: {
      options: [
        '`{user_id, full_name}` is a Candidate Key, and M:N relationships are stored inside a single comma-separated column.',
        '`{user_id, full_name}` is a Super Key (not a Candidate Key), and M:N relationships require a junction table holding both Foreign Keys.',
        '`email` is a Foreign Key because it is unique.',
        'A Primary Key can accept one NULL value per table.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Removing `full_name` leaves `{user_id}` still unique, so `{user_id, full_name}` is not minimal; comma-separated lists violate 1NF too.',
        'Correct: Candidate Keys must be minimal (only `{user_id}` and `{email}`), `{user_id, full_name}` is a Super Key, and M:N links decompose into a junction table.',
        'Incorrect: Uniqueness inside the same table makes `email` a Candidate/Alternate Key, not a Foreign Key.',
        'Incorrect: Entity Integrity strictly forbids NULLs in any Primary Key column.',
      ],
    },
    hints: [
      'Ask: If you drop `full_name` from `{user_id, full_name}`, does `{user_id}` still uniquely identify a row?',
      'Because `{user_id}` alone is unique, `{user_id, full_name}` fails the "minimal" test for a Candidate Key.',
      'Relational databases resolve M:N links cleanly via a separate junction table.',
    ],
    approaches: {
      naive: {
        title: 'Denormalized Array / Excess Composite Key',
        summary: 'Stores CSV IDs in one cell or bloated primary keys.',
        code: `CREATE TABLE users (user_id INT, tags TEXT); -- '10,12,15'`,
      },
      optimal: {
        title: 'Minimal PK + M:N Junction Table',
        summary: 'Clean entity keys with normalized foreign-key bridges.',
        code: `CREATE TABLE enrollments (student_id INT REFERENCES students, course_id INT REFERENCES courses, PRIMARY KEY (student_id, course_id));`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Infosys', 'Cognizant GenC'],
    interview_followup:
      'What happens when you try to delete a parent Department row referenced by Employees if the FK uses `ON DELETE RESTRICT` vs `ON DELETE SET NULL`?',
  },
  {
    problem_id: 'core-dbms-fnd-02',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Foundation',
    benchmark_source_style: 'Relational Algebra & Query Planning',
    topic: 'Relational Algebra Basics (σ, π, ⋈, Division)',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      'SQL queries compile internally to Relational Algebra trees: `σ` (Select rows = `WHERE`), `π` (Project columns = `SELECT`), `⋈` (Join), and `÷` (Division for "ALL courses").',
    real_world_analogy:
      'Think of Relational Algebra as assembly line stations on a spreadsheet: `σ` filters out unwanted rows horizontally, `π` slices away unneeded columns vertically, and `⋈` staples matching slips from two tables together.',
    concept_explanation_md: `**Relational Algebra** is the mathematical foundation underlying SQL query optimizers:

| Operator | Symbol | SQL Equivalent | Purpose |
| :--- | :--- | :--- | :--- |
| **Selection** | \`σ_cond(R)\` | \`WHERE cond\` | Keeps only **rows** satisfying predicate (degree unchanged) |
| **Projection** | \`π_cols(R)\` | \`SELECT DISTINCT cols\` | Keeps only named **columns** & removes duplicates |
| **Rename** | \`ρ_x(R)\` | \`AS x\` | Renames relation/columns (for self-joins) |
| **Union / Intersect / Diff** | \`∪, ∩, −\` | \`UNION, INTERSECT, EXCEPT\` | Same column count & compatible types required |
| **Theta / Natural Join** | \`R ⋈ S\` | \`INNER JOIN\` | Combines matching rows across \`R\` and \`S\` |
| **Division** | \`R ÷ S\` | \`NOT EXISTS / COUNT = ...\` | Finds A entities paired with **EVERY** B entity in \`S\` |

- **Query Optimization Tip:** Always push **Selection (\`σ\`)** BEFORE **Join (\`⋈\`)** to shrink table sizes before multiplying rows!`,
    concept_diagram: `Unoptimized:  π_name( σ_city='Pune'( Customers ⋈ Orders ) )   <-- Joins ALL rows first!
Optimized:    π_name( σ_city='Pune'(Customers) ⋈ Orders )     <-- Push σ down! Smaller Join!`,
    key_terms: [
      {
        term: 'Selection (σ) vs Projection (π)',
        definition: 'Selection filters horizontal tuples (`WHERE`); Projection picks vertical attributes (`SELECT`) and deduplicates set semantics.',
      },
      {
        term: 'Relational Division (÷)',
        definition: 'Set operator answering universal quantification queries like "Students who enrolled in ALL Core CS courses".',
      },
    ],
    worked_example_md: `Translate \`π_{emp_name}(σ_{salary > 70000}(Employees))\`:
1. Inner \`σ_{salary > 70000}(Employees)\` filters rows where \`salary > 70000\` (like \`WHERE salary > 70000\`).
2. Outer \`π_{emp_name}(...)\` picks only the \`emp_name\` column and eliminates duplicate names (\`SELECT DISTINCT emp_name\`).`,
    common_mistakes: [
      'Confusing Relational Algebra "Selection (σ)" with SQL `SELECT`! In Relational Algebra, `σ` is `WHERE` (rows), while `π` is `SELECT` (columns).',
    ],
    lmn_summary_md:
      '- `σ` (Sigma) = `WHERE` row filter; `π` (Pi) = `SELECT DISTINCT` column projection.\n- Query optimizers push `σ` below `⋈` (Join) to cut intermediate memory size.',
    schema_seed_id: null,
    prompt_text:
      'In Relational Algebra, which expression corresponds to "Filter orders where `status = PAID` first, join with `Customers`, and then output unique customer names", and which operator stands for `WHERE`?',
    starter_payload: {
      options: [
        '`σ` stands for SQL SELECT columns, and `π` stands for SQL WHERE rows.',
        '`σ` (Selection) corresponds to `WHERE`; `π_{name}(Customers ⋈ σ_{status=\'PAID\'}(Orders))` pushes the row filter before the join.',
        '`Customers × Orders` computes an optimized left outer join.',
        'Set difference `R − S` requires no matching column counts.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: It is the opposite—`σ` selects rows (`WHERE`), and `π` projects columns (`SELECT`).',
        'Correct: Pushing `σ_{status=\'PAID\'}` down inside `Orders` shrinks intermediate join size while `π_{name}` projects unique names.',
        'Incorrect: `×` is a full Cartesian product without any join predicate.',
        'Incorrect: Union/Difference require union-compatible schemas (same arity and domain types).',
      ],
    },
    hints: [
      'Remember the classic trap: Relational Algebra Selection `σ` = SQL `WHERE`, NOT `SELECT`!',
      'Optimizers apply `σ` filters as early (close to the base table) as possible before joining.',
      'Projecting unique names at the top uses `π_{name}(...)`.',
    ],
    approaches: {
      naive: {
        title: 'Filter After Full Cartesian/Join',
        summary: 'Carries unpaid orders through the join before discarding them.',
        code: `σ_status='PAID'(Customers ⋈ Orders)`,
      },
      optimal: {
        title: 'Selection Pushdown + Projection',
        summary: 'Pre-filters unpaid orders before joining with Customers.',
        code: `π_name(Customers ⋈ σ_status='PAID'(Orders))`,
      },
    },
    company_tags: ['TCS Digital', 'Infosys SE', 'Wipro', 'Cognizant'],
    interview_followup:
      'How do you express Relational Algebra Division ("Students who completed ALL courses") in SQL using `GROUP BY` or `NOT EXISTS`?',
  },
  {
    problem_id: 'core-dbms-fnd-03',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Foundation',
    benchmark_source_style: 'Normalization & Functional Dependency Drill',
    topic: 'Normalization Step-by-Step: 1NF, 2NF, 3NF & Functional Dependencies',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      '1NF = atomic values; 2NF = no partial dependency on part of a composite PK; 3NF = no transitive dependency (`NonKey -> NonKey`).',
    real_world_analogy:
      'Normalization stops "copy-paste chaos". If a store saves the supplier’s phone number on 10,000 individual product invoice rows, changing 1 phone number forces 10,000 edits (Update Anomaly) and deleting the last product loses the phone number (Delete Anomaly)!',
    concept_explanation_md: `**Functional Dependency (\`X -> Y\`):** Knowing column set \`X\` uniquely determines \`Y\` (e.g., \`student_id -> student_name\`). Unnormalized tables cause **Insertion, Update, and Deletion Anomalies**.

### Progressive Normal Forms
1. **1NF (First Normal Form):** Every column stores a single **atomic** value (no comma-separated lists \`"C++, Java"\` or repeating \`phone1, phone2\` columns).
2. **2NF (Second Normal Form):** Must be in 1NF AND have **NO Partial Dependency**—every non-key attribute must depend on the **WHOLE Primary Key**, not just half of a composite key! *(Tables with single-column PKs in 1NF are automatically in 2NF!)*
3. **3NF (Third Normal Form):** Must be in 2NF AND have **NO Transitive Dependency**—no non-key column may determine another non-key column (\`PK -> Dept_ID -> Dept_Name\`).`,
    concept_diagram: `Enroll(student_id, course_id | student_name, course_title, room_id, room_floor)
PK = (student_id, course_id)
  |-- Partial Dep bug (breaks 2NF): student_id -> student_name
  |-- Transitive Dep bug (breaks 3NF): room_id -> room_floor (NonKey -> NonKey!)
Fix: Split into Students(student_id, student_name), Rooms(room_id, room_floor),
     Courses(course_id, course_title, room_id), Enroll(student_id, course_id).`,
    key_terms: [
      {
        term: 'Partial Dependency (2NF Trap)',
        definition: 'A non-prime attribute depends on a strict subset of a Candidate Key (e.g. `{A, B} -> C`, yet `A -> C`).',
      },
      {
        term: 'Transitive Dependency (3NF Trap)',
        definition: 'Key `K -> A` and non-prime `A -> B` (so `B` depends indirectly on `K` via non-prime `A`).',
      },
    ],
    worked_example_md: `Suppose \`Orders(order_id, city_pin, city_name)\` has single-column PK \`order_id\`.
- Is it in **1NF**? Yes (atomic scalar cells).
- Is it in **2NF**? Yes (single-column PK cannot have partial dependency!).
- Is it in **3NF**? **NO!** \`order_id -> city_pin\` and non-key \`city_pin -> city_name\` (transitive dependency!). Fix by moving \`Cities(city_pin, city_name)\` into its own table.`,
    common_mistakes: [
      'Checking 2NF partial dependency when the table has a single-column PK—partial dependency ONLY happens with composite Candidate Keys!',
      'Confusing 2NF with 3NF: `part_of_PK -> NonKey` violates 2NF, whereas `NonKey -> NonKey` violates 3NF.',
    ],
    lmn_summary_md:
      '- **1NF:** Atomic columns.\n- **2NF:** Eliminate `part_of_PK -> NonKey`.\n- **3NF:** Eliminate `NonKey -> NonKey`.',
    schema_seed_id: null,
    prompt_text:
      'Consider `ProjectAssign(emp_id, proj_id, emp_name, hours_worked)` with Candidate Key `{emp_id, proj_id}`, plus FD `emp_id -> emp_name`. Which highest Normal Form does this table CURRENTLY satisfy, and why?',
    starter_payload: {
      options: [
        '1NF only (violates 2NF because `emp_name` partially depends on `emp_id`, part of the composite key `{emp_id, proj_id}`).',
        '3NF because `emp_id` is part of the key.',
        '2NF only (violates 3NF due to transitive dependency).',
        'BCNF because every column is atomic.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 0,
      scenarioExplanations: [
        'Correct: Since `{emp_id, proj_id}` is the only Candidate Key and non-prime `emp_name` depends solely on proper subset `emp_id`, it suffers Partial Dependency -> fails 2NF, stays at 1NF.',
        'Incorrect: Partial dependency breaks 2NF and 3NF immediately.',
        'Incorrect: `emp_id` is a prime attribute (part of PK), so `emp_id -> emp_name` is Partial (2NF failure), not Transitive (3NF failure).',
        'Incorrect: Atomicity only grants 1NF, not BCNF.',
      ],
    },
    hints: [
      'Check if all cells are atomic -> yes (at least 1NF).',
      'Does non-key `emp_name` depend on the ENTIRE key `{emp_id, proj_id}` or only HALF (`emp_id`)?',
      'Partial dependency on half of a composite key violates 2NF, so the highest satisfied form is 1NF!',
    ],
    approaches: {
      naive: {
        title: 'Store emp_name Repeatedly Per Assignment',
        summary: 'Changing an employee’s name requires updating every project row.',
        code: `ProjectAssign(emp_id, proj_id, emp_name, hours_worked)`,
      },
      optimal: {
        title: 'Decompose to Clean 3NF Tables',
        summary: 'Isolate `Employees(emp_id, emp_name)` and `Assignments(emp_id, proj_id, hours_worked)`.',
        code: `Employees(emp_id PK, emp_name)\nAssignments(emp_id, proj_id, hours_worked)`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Infosys', 'Cognizant GenC'],
    interview_followup:
      'Can a normalized 3NF database ever intentionally be *denormalized* in production, and why?',
  },
  {
    problem_id: 'core-dbms-fnd-04',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Foundation',
    benchmark_source_style: 'SQL Foundations Practice Lab',
    topic: 'SQL Filtering, NULL Semantics & Ordering',
    difficulty: 'Easy',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      '`NULL` represents "unknown", never empty string or zero—comparing `col = NULL` ALWAYS evaluates to UNKNOWN (falsy); use `col IS NULL`.',
    real_world_analogy:
      'If two locked envelopes have unknown contents (`NULL`), asking "does Envelope A equal Envelope B?" (`NULL = NULL`) cannot be answered True—you must ask `IS ENVELOPE EMPTY` (`IS NULL`)!',
    concept_explanation_md: `Before writing JOINs or Window functions, master **SQL three-valued logic (\`TRUE\`, \`FALSE\`, \`UNKNOWN\`)**:

1. **\`WHERE\` Row Filtering:** Filters rows *before* grouping or sorting. Combine predicates with \`AND\` / \`OR\`.
2. **The \`= NULL\` Trap:** In SQL, ANY comparison with \`NULL\` (\`coupon_code = NULL\` or even \`coupon_code != NULL\`) evaluates to \`UNKNOWN\`, so \`WHERE\` drops the row! ALWAYS use **\`IS NULL\`** or **\`IS NOT NULL\`**.
3. **Deterministic Sorting:** Without \`ORDER BY\`, a database engine may return rows in arbitrary heap order; always specify \`ORDER BY col ASC\`.`,
    concept_diagram: `orders row: coupon_code = NULL
  |-- WHERE coupon_code = NULL   --> UNKNOWN (Dropped!)
  |-- WHERE coupon_code != 'X'   --> UNKNOWN (Dropped!)
  |-- WHERE coupon_code IS NULL  --> TRUE    (Kept!)`,
    key_terms: [
      {
        term: 'Three-Valued Logic',
        definition: 'SQL predicates evaluate to `TRUE`, `FALSE`, or `UNKNOWN` (`NULL` comparisons yield `UNKNOWN`).',
      },
      {
        term: 'IS NULL / IS NOT NULL',
        definition: 'Special unary predicates specifically checking for missing `NULL` values.',
      },
    ],
    worked_example_md: `Given \`orders\`:
- Order 101: \`status='PAID', total=1200, coupon='SAVE10'\`
- Order 102: \`status='PAID', total=800, coupon=NULL\`
- Order 103: \`status='CANCELLED', total=950, coupon=NULL\`
Querying \`WHERE status = 'PAID' AND coupon_code IS NULL\` selects **Order 102** cleanly while skipping Order 101 (used a coupon) and Order 103 (cancelled).`,
    common_mistakes: [
      'Writing `WHERE coupon_code = NULL` (returns 0 rows silently!).',
      'Forgetting single quotes around string literals (`status = PAID` fails; must be `\'PAID\'`).',
    ],
    lmn_summary_md:
      '- Filter predicates: `WHERE status = \'PAID\' AND coupon_code IS NULL`.\n- Return columns `order_id, customer_id, total_amount` sorted by `order_id ASC`.',
    schema_seed_id: 'schema_ecommerce_v1',
    prompt_text:
      'Write a SQL query on `orders` returning `order_id`, `customer_id`, and `total_amount` for all `PAID` orders that have NO coupon (`coupon_code IS NULL`), ordered by `order_id ASC`.',
    starter_payload: {
      sql: `SELECT order_id, customer_id, total_amount
FROM orders
-- TODO: filter PAID status AND missing coupon_code
ORDER BY order_id ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT order_id, customer_id, total_amount FROM orders WHERE status = 'PAID' AND coupon_code IS NULL ORDER BY order_id ASC`,
    },
    hints: [
      "Add `WHERE status = 'PAID' AND coupon_code IS NULL` before `ORDER BY`.",
      'Never write `coupon_code = NULL`; SQL treats `= NULL` as UNKNOWN.',
      'Project exact columns `order_id, customer_id, total_amount` sorted `ORDER BY order_id ASC`.',
    ],
    approaches: {
      naive: {
        title: '= NULL Comparison Bug',
        summary: 'Using `coupon_code = NULL` always returns zero rows in SQL.',
        code: `SELECT order_id, customer_id, total_amount FROM orders WHERE status = 'PAID' AND coupon_code = NULL;`,
      },
      optimal: {
        title: 'Three-Valued IS NULL Filter',
        summary: 'Properly tests both paid status and NULL coupon cleanly.',
        code: `SELECT order_id, customer_id, total_amount FROM orders WHERE status = 'PAID' AND coupon_code IS NULL ORDER BY order_id ASC;`,
      },
    },
    company_tags: ['TCS NQT', 'Cognizant GenC', 'Wipro NLTH'],
    interview_followup:
      'What does `COUNT(*)` vs `COUNT(coupon_code)` return on a table of 4 orders where 2 coupons are `NULL`?',
  },
  {
    problem_id: 'core-w4-sql-05',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Foundation',
    benchmark_source_style: 'SQL-50 Join Filter',
    topic: 'High-Balance Branch Accounts (Indexed Join & Projection)',
    difficulty: 'Easy',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      'Join `accounts` with `branches` using indexed FK `branch_id` and select explicit columns (avoid `SELECT *` to enable covering index scans and lower network I/O).',
    real_world_analogy:
      'Asking a librarian for just the book title and aisle number (`SELECT a.holder, b.city`) is much faster than photocopying every entire ledger page (`SELECT *`).',
    concept_explanation_md: `An **\`INNER JOIN\`** connects two related tables by matching a child table's Foreign Key (\`accounts.branch_id\`) against the parent table's Primary Key (\`branches.branch_id\`).

1. Always qualify shared column names with table aliases (\`a.balance\`, \`b.city\`).
2. Avoid \`SELECT *\` in production—selecting explicit columns cuts serialization cost and lets databases satisfy queries purely from an index (*Covering Index* / Index-Only Scan).`,
    concept_diagram: `accounts (branch_id FK) ==[ INNER JOIN ON a.branch_id = b.branch_id ]==> branches (branch_id PK)
   --> WHERE a.balance > 20000
   --> ORDER BY a.balance DESC`,
    key_terms: [
      {
        term: 'INNER JOIN',
        definition: 'Returns only pairs where the join condition matches in both left and right tables.',
      },
      {
        term: 'Covering Index Scan',
        definition: 'Query reads every requested column directly from B+Tree index leaves without touching base heap table pages.',
      },
    ],
    worked_example_md: `In \`schema_banking_v1\`:
- Pooja (\`Mumbai/Bengaluru?\` wait: \`branch_id=2 -> Bengaluru\`, \`balance=68000\`) > 20000 -> Row 1.
- Ananya (\`branch_id=1 -> Mumbai\`, \`balance=45000\`) > 20000 -> Row 2.
- Karthik (\`balance=12000\`) filtered out by \`WHERE a.balance > 20000\`.`,
    common_mistakes: [
      'Forgetting the `ON a.branch_id = b.branch_id` clause, which creates an accidental Cartesian product multiplying rows!',
    ],
    lmn_summary_md:
      '- Columns: `holder`, `city`, `balance` for `balance > 20000`, `ORDER BY balance DESC`.',
    schema_seed_id: 'schema_banking_v1',
    prompt_text:
      'List `holder`, `city`, and `balance` for accounts with `balance > 20000` joined with `branches`, ordered by `balance DESC`.',
    starter_payload: {
      sql: `SELECT a.holder, b.city, a.balance
FROM accounts a
-- TODO: INNER JOIN branches b, filter balance > 20000, and order DESC
ORDER BY a.balance DESC;`,
    },
    validation_payload: {
      referenceSql: `SELECT a.holder, b.city, a.balance FROM accounts a INNER JOIN branches b ON a.branch_id = b.branch_id WHERE a.balance > 20000 ORDER BY a.balance DESC`,
    },
    hints: [
      'Join `accounts a` to `branches b` on `a.branch_id = b.branch_id`.',
      'Apply `WHERE a.balance > 20000`.',
      'Sort with `ORDER BY a.balance DESC`.',
    ],
    approaches: {
      naive: {
        title: 'SELECT * Without Filter',
        summary: 'Scans unnecessary columns and dormant accounts.',
        code: `SELECT * FROM accounts JOIN branches ON accounts.branch_id = branches.branch_id;`,
      },
      optimal: {
        title: 'Projected Indexed Join',
        summary: 'Projects only needed columns and filters > 20000 early.',
        code: `SELECT a.holder, b.city, a.balance FROM accounts a INNER JOIN branches b ON a.branch_id = b.branch_id WHERE a.balance > 20000 ORDER BY a.balance DESC;`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Deloitte'],
    interview_followup: 'Why does `SELECT *` hurt covering index scans in PostgreSQL?',
  },
  {
    problem_id: 'core-dbms-core-01',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Core',
    benchmark_source_style: 'BCNF & Lossless Decomposition',
    topic: 'BCNF Decomposition vs 3NF & Lossless Joins',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      'BCNF (Boyce-Codd Normal Form) requires that for EVERY non-trivial functional dependency `X -> Y`, `X` MUST be a Super Key—fixing rare overlapping candidate-key anomalies left by 3NF.',
    real_world_analogy:
      '3NF says "each non-key depends on a key, no chained non-keys." BCNF is even stricter: "NOBODY—not even a non-superkey inside a composite key—can dictate another column!"',
    concept_explanation_md: `Notice a subtle loophole in **3NF**: \`3NF\` allows \`X -> A\` if \`A\` is a *prime* attribute (part of a candidate key), even when \`X\` itself is NOT a Super Key!

### When 3NF Fails and BCNF Steps In
Suppose \`Teaching(student, subject, teacher)\` follows two rules:
1. Each \`(student, subject)\` has one assigned \`teacher\`: \`{student, subject} -> teacher\` (Candidate Key #1)
2. Every \`teacher\` teaches ONLY ONE \`subject\`: \`teacher -> subject\`! (Wait: therefore \`{student, teacher}\` is ALSO a Candidate Key!)

Notice \`teacher -> subject\`:
- \`subject\` is prime (part of key \`{student, subject}\`), so **3NF passes**!
- Yet \`teacher\` is **NOT a Super Key** (one teacher teaches many students!) -> violates **BCNF** and repeats \`(teacher, subject)\` on every student row!
- **BCNF Fix:** Split into \`T1(teacher, subject)\` + \`T2(student, teacher)\`—notice \`T1 ∩ T2 = {teacher}\`, which is a key of \`T1\`, guaranteeing a **Lossless Join**!`,
    concept_diagram: `Teaching(student, subject, teacher)  [3NF OK, BCNF BROKEN because teacher -> subject!]
       |
       +--> Split on offending FD (teacher -> subject):
            [T1: teacher PK, subject]   AND   [T2: student PK, teacher PK/FK]
Lossless Join Check: T1 ∩ T2 = {teacher} -> is Super Key of T1! (Zero spurious rows!)`,
    key_terms: [
      {
        term: 'BCNF Rule',
        definition: 'For every non-trivial FD `X -> Y`, `X` MUST be a Super Key.',
      },
      {
        term: 'Lossless Join Property',
        definition: 'Splitting `R` into `R1` and `R2` is lossless iff `(R1 ∩ R2)` is a Super Key of `R1` OR `R2`.',
      },
    ],
    worked_example_md: `Relation \`R(A, B, C)\` with FDs \`{A, B} -> C\` and \`C -> B\`:
- Candidate keys: \`{A, B}\` and \`{A, C}\` (both determine all attributes).
- Is \`C -> B\` valid in **3NF**? Yes, \`B\` is prime!
- Is \`C -> B\` valid in **BCNF**? No! \`C\` alone is NOT a Super Key (\`C+ = {C, B}\`, misses \`A\`).
- Decompose into \`R1(C, B)\` and \`R2(A, C)\` -> both in BCNF! *(Trade-off: sometimes BCNF cannot preserve every multi-column FD simultaneously.)*`,
    common_mistakes: [
      'Saying every 3NF relation is automatically in BCNF—multi-overlapping Candidate Keys break BCNF whenever a non-superkey determines a prime attribute.',
    ],
    lmn_summary_md:
      '- **3NF:** `X` is Super Key OR `Y` is prime attribute.\n- **BCNF:** `X` MUST ALWAYS be a Super Key (stricter).\n- **Lossless Join:** Intersection `(R1 ∩ R2)` must be a key of at least one decomposed table.',
    schema_seed_id: null,
    prompt_text:
      'In `CourseMentors(student_id, subject, mentor_id)`, each `(student_id, subject)` has one mentor, AND each mentor only ever mentors one `subject` (`mentor_id -> subject`). Candidate keys are `{student_id, subject}` and `{student_id, mentor_id}`. Which statement holds?',
    starter_payload: {
      options: [
        'It fails 2NF immediately.',
        'It satisfies 3NF (since `subject` is prime) but violates BCNF (since `mentor_id` is NOT a Super Key).',
        'It satisfies BCNF because there are two candidate keys.',
        'Decomposing into `Mentors(mentor_id, subject)` and `Pairs(student_id, subject)` guarantees a lossless join.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: No partial dependency of a non-prime attribute exists, so 2NF and 3NF hold.',
        'Correct: `mentor_id -> subject` determines a prime attribute from a non-superkey, placing the table in 3NF but NOT BCNF.',
        'Incorrect: Multiple overlapping keys create the exact anomaly BCNF prohibits.',
        'Incorrect: Their intersection `{subject}` is NOT a superkey of either table (`Pairs` would need `(student_id, mentor_id)` to avoid lossy joins!).',
      ],
    },
    hints: [
      'Test the 3NF rule on `mentor_id -> subject`: is `subject` part of a Candidate Key (prime)? Yes!',
      'Test the stricter BCNF rule on `mentor_id -> subject`: is `mentor_id` alone a Super Key? No!',
      'Therefore it satisfies 3NF but violates BCNF.',
    ],
    approaches: {
      naive: {
        title: 'Store (student, subject, mentor) Together',
        summary: 'Repeats mentor’s fixed subject across every student row.',
        code: `CourseMentors(student_id, subject, mentor_id)`,
      },
      optimal: {
        title: 'Lossless BCNF Split',
        summary: 'Intersect on `mentor_id` (key of `Mentors`) for zero spurious joins.',
        code: `Mentors(mentor_id PK, subject)\nStudentMentors(student_id, mentor_id)`,
      },
    },
    company_tags: ['Amazon', 'Infosys SP', 'TCS Prime', 'Oracle'],
    interview_followup:
      'Why might a database architect stay at 3NF instead of decomposing all the way to BCNF?',
  },
  {
    problem_id: 'core-dbms-core-02',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Core',
    benchmark_source_style: 'Transactions & ACID Engineering',
    topic: 'ACID Properties, WAL Logs & Transaction State Machine',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      'Atomicity = all-or-nothing Undo rollback; Consistency = constraints preserved; Isolation = concurrent serializability; Durability = committed writes survive crashes via WAL.',
    real_world_analogy:
      'Think of a UPI ₹500 transfer from Alice to Bob: **Atomicity** ensures Alice isn’t debited unless Bob is credited; **Consistency** keeps total ₹ unchanged; **Isolation** stops simultaneous transfers from corrupting balance; **Durability** writes receipts to disk before saying "Success!".',
    concept_explanation_md: `A **Database Transaction** groups multiple SQL queries into one logical indivisible unit of work (\`BEGIN ... COMMIT\`).

### 1. How Databases Enforce Each Letter of ACID
- **A — Atomicity:** If step 2 fails after step 1 updated a row, the engine replays **Undo Logs** to roll everything back to the starting state.
- **C — Consistency:** All schema rules (\`PRIMARY KEY\`, \`FOREIGN KEY\`, \`CHECK balance >= 0\`) stay valid before and after commit.
- **I — Isolation:** Concurrent users do not read half-finished writes (implemented via Two-Phase Locking or MVCC snapshots).
- **D — Durability:** Even if server power dies 1ms after \`COMMIT\` succeeds, changes persist because they were appended to the sequential **Write-Ahead Log (WAL / Redo Log)** on disk first!

### 2. Transaction State Diagram
\`Active -> Partially Committed -> Committed\` (or \`Active -> Failed -> Aborted\`)`,
    concept_diagram: `             [ Active ]
            /          \\
    (error)             (final stmt runs)
      v                       v
  [ Failed ]         [ Partially Committed ]
      |                   /            \\
  (rollback)       (WAL flush OK)   (disk error)
      v                 v                v
  [ Aborted ]     [ Committed ]     [ Failed -> Aborted ]`,
    key_terms: [
      {
        term: 'Write-Ahead Logging (WAL)',
        definition: 'Appending mutation records to persistent log files BEFORE confirming commit so Redo recovery replays lost RAM pages.',
      },
      {
        term: 'Undo vs Redo Log',
        definition: 'Undo rolls back uncommitted failed transactions (Atomicity); Redo reapplies committed transactions lost from buffer RAM on crash (Durability).',
      },
    ],
    worked_example_md: `Suppose power fails right after a client receives \`COMMIT OK\`, before dirty buffer pages in RAM flush to the main table file.
Upon reboot, the DB reads the **WAL Redo Log**, detects transactions with a \`COMMIT\` record, and replays their writes—guaranteeing **Durability** without forcing expensive random disk writes on every query!`,
    common_mistakes: [
      'Confusing Atomicity (all statements in ONE transaction execute or rollback together) with Isolation (keeping TWO concurrent transactions from stepping on each other).',
    ],
    lmn_summary_md:
      '- **Atomicity:** Undo logs roll back partial failures.\n- **Durability:** WAL (Redo logs) survive sudden crashes after commit.\n- **State Flow:** `Active -> Partially Committed -> Committed` (or `Failed -> Aborted`).',
    schema_seed_id: null,
    prompt_text:
      'A database returns `COMMIT` success to a payment API, and 2 milliseconds later the server loses power before dirty RAM buffer pages finish flushing to the main B+Tree heap files. Which ACID property is preserved, and by what mechanism?',
    starter_payload: {
      options: [
        'Isolation via Foreign Key constraints.',
        'Durability via the Write-Ahead Log (WAL / Redo Log) flushed safely on commit.',
        'Atomicity via MVCC snapshots.',
        'Consistency via `GROUP BY` locking.',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Foreign keys maintain referential integrity (Consistency), not crash survival.',
        'Correct: Flushing WAL/Redo records sequentially on commit guarantees Durability—committed writes replay cleanly on restart.',
        'Incorrect: MVCC snapshots provide Isolation; Atomicity relies on Undo rollback.',
        'Incorrect: Unrelated SQL clause.',
      ],
    },
    hints: [
      'Which ACID letter promises "once committed, data never gets lost even in power loss or crashes"?',
      'Think how DBMS recovery replays committed transactions that were still in RAM buffers: Redo/WAL.',
      'Durability + Write-Ahead Log (WAL).',
    ],
    approaches: {
      naive: {
        title: 'Write Only in Volatile RAM',
        summary: 'Loses committed payments whenever the process restarts.',
        code: `UPDATE accounts SET bal = bal - 500; -- Unflushed RAM loses data`,
      },
      optimal: {
        title: 'WAL-Backed ACID Transaction',
        summary: 'Writes WAL sequentially on COMMIT before returning ACK.',
        code: `BEGIN;\nUPDATE accounts SET bal = bal - 500 WHERE id = 1;\nUPDATE accounts SET bal = bal + 500 WHERE id = 2;\nCOMMIT; -- WAL fsynced!`,
      },
    },
    company_tags: ['TCS NQT', 'Accenture', 'Infosys SE', 'Wipro'],
    interview_followup:
      'Why does appending to a sequential WAL file run orders of magnitude faster than flushing scattered random B+Tree pages immediately on commit?',
  },
  {
    problem_id: 'core-w3-sql-01',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Core',
    benchmark_source_style: 'SQLZoo Ramp-Up Drill',
    topic: 'Customers With Zero Orders (LEFT JOIN + IS NULL)',
    difficulty: 'Easy',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      '"Never / Zero matching rows" -> LEFT JOIN followed by `WHERE right_table.pk IS NULL` (Anti-Join Pattern).',
    real_world_analogy:
      'Take your full attendance sheet (`customers` on the Left) and match against submitted exam papers (`orders` on the Right). Students with blank exam slots (`o.order_id IS NULL`) are the ones who never submitted!',
    concept_explanation_md: `An \`INNER JOIN\` drops unmatched customers completely—making it useless for finding "who NEVER did X".

1. Start with **\`LEFT JOIN orders o ON c.customer_id = o.customer_id\`** so EVERY customer stays in the result set, even if they have 0 orders (their order columns become \`NULL\`).
2. Keep only those padded rows via **\`WHERE o.order_id IS NULL\`**.
3. *Danger Warning:* Never filter right-table conditions like \`AND o.status = 'PAID'\` inside \`WHERE\` if you still want unmatched left rows—that silently converts your \`LEFT JOIN\` into an \`INNER JOIN\`! Put join filters inside \`ON\`.`,
    concept_diagram: `customers c                orders o
[1: Aarav]  --match-->  [101, cust=1]  (dropped by WHERE o.order_id IS NULL)
[4: Meera]  --none--->  [NULL, NULL]   <-- KEPT! (Zero orders!)`,
    key_terms: [
      {
        term: 'Anti-Join (LEFT JOIN + IS NULL)',
        definition: 'Idiomatic SQL pattern finding left rows that have zero corresponding records in the right table.',
      },
    ],
    worked_example_md: `On \`schema_ecommerce_v1\`:
- Aarav (1), Diya (2), and Kabir (3) all appear in \`orders\`.
- Meera (4) has ZERO rows in \`orders\`, so after \`LEFT JOIN\` her \`o.order_id\` is \`NULL\` -> query returns \`Meera | Chennai\`.`,
    common_mistakes: [
      'Using `NOT IN (SELECT customer_id FROM orders)`—if even ONE row in `orders` has `customer_id = NULL`, `NOT IN` returns ZERO rows completely!',
    ],
    lmn_summary_md:
      '- Never write `= NULL`; always use `IS NULL`.\n- Sort deterministically with `ORDER BY c.name ASC`.',
    schema_seed_id: 'schema_ecommerce_v1',
    prompt_text:
      'Write a SQL query returning `name` and `city` of all customers who have NEVER placed any order, sorted by `name ASC`.',
    starter_payload: {
      sql: `SELECT c.name, c.city
FROM customers c
-- TODO: LEFT JOIN orders and filter unmatched rows
ORDER BY c.name ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT c.name, c.city FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL ORDER BY c.name ASC`,
    },
    hints: [
      'Use LEFT JOIN orders o ON c.customer_id = o.customer_id so unmatched customers stay.',
      'Check WHERE o.order_id IS NULL (never = NULL).',
      'Return only `c.name, c.city` ordered by `c.name ASC`.',
    ],
    approaches: {
      naive: {
        title: 'INNER JOIN Trap',
        summary: 'INNER JOIN drops customers without orders completely.',
        code: `SELECT c.name, c.city FROM customers c INNER JOIN orders o ON c.customer_id = o.customer_id;`,
      },
      optimal: {
        title: 'LEFT JOIN Anti-Join Pattern',
        summary: 'Preserves unmatched left rows and isolates NULL right keys.',
        code: `SELECT c.name, c.city FROM customers c LEFT JOIN orders o ON c.customer_id = o.customer_id WHERE o.order_id IS NULL ORDER BY c.name ASC;`,
      },
    },
    company_tags: ['TCS NQT', 'Infosys', 'Accenture'],
    interview_followup:
      'What breaks if you replace `LEFT JOIN + IS NULL` with `NOT IN (SELECT customer_id FROM orders)` when `orders.customer_id` contains a NULL?',
  },
  {
    problem_id: 'core-w3-sql-02',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Core',
    benchmark_source_style: 'SQLZoo Ramp-Up Drill',
    topic: 'High-Value Paid Customers (WHERE + GROUP BY + HAVING)',
    difficulty: 'Easy',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      'Filter individual rows (`status = \'PAID\'`) in `WHERE` BEFORE aggregating, then filter `SUM(...)` aggregates in `HAVING`.',
    real_world_analogy:
      'Think of tallying valid votes: first throw out spoiled/cancelled ballots (`WHERE status = \'PAID\'`), count ballots into piles per candidate (`GROUP BY`), and finally announce candidates above 1500 (`HAVING SUM >= 1500`).',
    concept_explanation_md: `Because SQL executes **\`WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY\`**, \`WHERE\` and \`HAVING\` serve two strictly separate stages:

1. **\`WHERE\`** inspects ONE raw row at a time—cannot call \`SUM()\`, \`COUNT()\`, or \`AVG()\` here!
2. **\`GROUP BY\`** collapses rows sharing the same key (\`customer_id\`) into one bucket per customer.
3. **\`HAVING\`** filters ENTIRE aggregated buckets (\`HAVING SUM(total_amount) >= 1500\`).`,
    concept_diagram: `orders --> [ WHERE status = 'PAID' ] --> [ GROUP BY customer_id ] --> [ HAVING SUM >= 1500 ] --> ORDER BY`,
    key_terms: [
      {
        term: 'WHERE vs HAVING',
        definition: '`WHERE` filters individual rows pre-grouping; `HAVING` filters grouped aggregates post-grouping.',
      },
    ],
    worked_example_md: `Customer 2 has one \`CANCELLED\` order (950), eliminated immediately by \`WHERE\`.
Customer 1 has PAID orders \`1200 + 800 = 2000\`. Customer 3 has PAID \`1500\`.
Both pass \`HAVING SUM(total_amount) >= 1500\`, ordered \`(1, 2000), (3, 1500)\`.`,
    common_mistakes: [
      'Putting `SUM(total_amount) >= 1500` inside `WHERE` (throws SQL error because aggregates do not exist yet during `WHERE`!).',
    ],
    lmn_summary_md: '- Columns: `customer_id`, `total_spend` (`SUM(total_amount)`).',
    schema_seed_id: 'schema_ecommerce_v1',
    prompt_text:
      'Return `customer_id` and `total_spend` (`SUM(total_amount)`) considering only `PAID` orders, keeping customers whose `total_spend >= 1500`. Order by `total_spend DESC, customer_id ASC`.',
    starter_payload: {
      sql: `SELECT customer_id, SUM(total_amount) AS total_spend
FROM orders
-- TODO: filter status = 'PAID', group, and apply HAVING
ORDER BY total_spend DESC, customer_id ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT customer_id, SUM(total_amount) AS total_spend FROM orders WHERE status = 'PAID' GROUP BY customer_id HAVING SUM(total_amount) >= 1500 ORDER BY total_spend DESC, customer_id ASC`,
    },
    hints: [
      "Filter `WHERE status = 'PAID'` before `GROUP BY customer_id`.",
      'Add `HAVING SUM(total_amount) >= 1500` after `GROUP BY`.',
      'Alias `SUM(total_amount) AS total_spend` and break ties by `customer_id ASC`.',
    ],
    approaches: {
      naive: {
        title: 'Aggregate in WHERE Error',
        summary: 'SQL rejects `WHERE SUM(total_amount) >= 1500` because WHERE runs before GROUP BY.',
        code: `SELECT customer_id, SUM(total_amount) FROM orders WHERE SUM(total_amount) >= 1500;`,
      },
      optimal: {
        title: 'WHERE + GROUP BY + HAVING Pipeline',
        summary: 'Pre-filters PAID orders before grouping cleanly.',
        code: `SELECT customer_id, SUM(total_amount) AS total_spend FROM orders WHERE status = 'PAID' GROUP BY customer_id HAVING SUM(total_amount) >= 1500 ORDER BY total_spend DESC, customer_id ASC;`,
      },
    },
    company_tags: ['Cognizant', 'TCS Digital', 'Deloitte'],
    interview_followup:
      "Why is filtering `status = 'PAID'` in WHERE faster than putting it inside HAVING?",
  },
  {
    problem_id: 'core-w3-sql-03',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Core',
    benchmark_source_style: 'SQLZoo Ramp-Up Drill',
    topic: 'NULL-Safe Quiz Scores (INNER JOIN + COALESCE)',
    difficulty: 'Moderate',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      'Replace ungraded `NULL` submission scores cleanly across every SQL dialect with standard `COALESCE(score, 0)`.',
    real_world_analogy:
      'Like an automated scorecard treating a blank absent answer sheet (`NULL`) as `0` marks so downstream percentage averages never output `NaN`/`NULL`.',
    concept_explanation_md: `**\`COALESCE(expr1, expr2, ...)\`** is ANSI-standard SQL supported identically in PostgreSQL, MySQL, and SQLite (unlike Oracle's \`NVL\` or T-SQL \`ISNULL\`). It returns the first non-\`NULL\` argument.

- Arithmetic with \`NULL\` poisons results: \`90 + NULL = NULL\`!
- Aggregate trap: \`AVG(score)\` ignores \`NULL\` rows completely (dividing only by non-null rows), whereas \`AVG(COALESCE(score, 0))\` counts ungraded submissions as \`0\`.`,
    concept_diagram: `submissions: (sub_id=4, student=Sana, course=2, score=NULL)
   --> COALESCE(sub.score, 0) ===> returns 0 cleanly!`,
    key_terms: [
      {
        term: 'COALESCE',
        definition: 'Portable ANSI SQL function returning its first non-NULL expression.',
      },
    ],
    worked_example_md: `In \`schema_edtech_v1\` for \`course_id = 2\`:
- Neha has \`score = 88\` -> \`COALESCE(88, 0) = 88\`.
- Sana has \`score = NULL\` -> \`COALESCE(NULL, 0) = 0\`.`,
    common_mistakes: [
      'Using vendor-specific `IFNULL()` or `NVL()` instead of standard `COALESCE()`.',
    ],
    lmn_summary_md: '- Columns: `full_name`, `final_score` ordered by `full_name ASC`.',
    schema_seed_id: 'schema_edtech_v1',
    prompt_text:
      'Query `students` and `submissions` for `course_id = 2`. Return `full_name` and `COALESCE(sub.score, 0) AS final_score`, ordered by `full_name ASC`.',
    starter_payload: {
      sql: `SELECT s.full_name, COALESCE(sub.score, 0) AS final_score
FROM students s
INNER JOIN submissions sub ON s.student_id = sub.student_id
-- TODO: filter course_id = 2
ORDER BY s.full_name ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT s.full_name, COALESCE(sub.score, 0) AS final_score FROM students s INNER JOIN submissions sub ON s.student_id = sub.student_id WHERE sub.course_id = 2 ORDER BY s.full_name ASC`,
    },
    hints: [
      'Join `students s` with `submissions sub` on `s.student_id = sub.student_id`.',
      'Filter `WHERE sub.course_id = 2`.',
      'Wrap `sub.score` inside `COALESCE(sub.score, 0) AS final_score`.',
    ],
    approaches: {
      naive: {
        title: 'Raw NULL Leakage',
        summary: 'Returns NULL for pending quizzes, breaking numeric averages downstream.',
        code: `SELECT s.full_name, sub.score FROM students s JOIN submissions sub ON s.student_id = sub.student_id;`,
      },
      optimal: {
        title: 'ANSI COALESCE Normalization',
        summary: 'Safely converts NULL scores to 0 across SQLite, PostgreSQL, and MySQL.',
        code: `SELECT s.full_name, COALESCE(sub.score, 0) AS final_score FROM students s INNER JOIN submissions sub ON s.student_id = sub.student_id WHERE sub.course_id = 2 ORDER BY s.full_name ASC;`,
      },
    },
    company_tags: ['Infosys SE', 'Accenture', 'Capgemini'],
    interview_followup: 'How does `AVG(score)` treat NULL rows differently from `AVG(COALESCE(score, 0))`?',
  },
  {
    problem_id: 'core-dbms-core-03',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Core',
    benchmark_source_style: 'SQL Self-Join & Hierarchy Lab',
    topic: 'Self-Join Manager Directory (LEFT JOIN + COALESCE)',
    difficulty: 'Moderate',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      'A **Self-Join** aliases the same table twice (`employees e LEFT JOIN employees m ON e.manager_id = m.emp_id`) so every employee pairs with their manager without dropping top-level executives (`manager_id IS NULL`).',
    real_world_analogy:
      'Imagine opening two copies of the same college directory side by side: Page A tracks the student (`e`), and Page B looks up their faculty mentor (`m`) by matching `e.mentor_id = m.id`!',
    concept_explanation_md: `Tables representing org charts, referral trees, or course prerequisites reference themselves via a **self-referencing Foreign Key** (\`employees.manager_id -> employees.emp_id\`).
1. Give the table two distinct aliases: \`employees e\` (employee) and \`employees m\` (manager).
2. Use **\`LEFT JOIN\`** (not \`INNER JOIN\`!) because top executives (\`Max\`, \`Janet\`) have \`manager_id = NULL\`.
3. Format missing manager names cleanly via **\`COALESCE(m.emp_name, 'Top Exec')\`**.`,
    concept_diagram: `employees e (emp_id=2, Joe, mgr=1) ===[ LEFT JOIN ON e.manager_id = m.emp_id ]===> employees m (emp_id=1, Max)
employees e (emp_id=1, Max, mgr=NULL) ===[ LEFT JOIN ]===> NULL -> COALESCE('Top Exec')`,
    key_terms: [
      {
        term: 'Self-Join',
        definition: 'Joining a table to itself using two distinct table aliases to resolve hierarchical parent-child relationships.',
      },
    ],
    worked_example_md: `In \`schema_hr_payroll_v1\`:
- \`Max\` has \`manager_id = NULL\` -> \`COALESCE(m.emp_name, 'Top Exec') = 'Top Exec'\`.
- \`Joe, Randy, Will\` have \`manager_id = 1\` -> matched to \`Max\`.`,
    common_mistakes: [
      'Using `INNER JOIN employees m`—which silently hides top executives whose `manager_id` is `NULL`!',
      'Forgetting table aliases (`e.emp_name`, `m.emp_name`), causing ambiguous column name errors.',
    ],
    lmn_summary_md:
      '- Self-Join: `employees e LEFT JOIN employees m ON e.manager_id = m.emp_id`.\n- Output `emp_name`, `manager_name`, `salary` sorted by `e.emp_id ASC`.',
    schema_seed_id: 'schema_hr_payroll_v1',
    prompt_text:
      'Write a Self-Join query on `employees` returning each employee’s `emp_name`, their direct manager’s name as `manager_name` (defaulting to `\'Top Exec\'` via `COALESCE` when `manager_id IS NULL`), and `salary`, ordered by `e.emp_id ASC`.',
    starter_payload: {
      sql: `SELECT
  e.emp_name,
  COALESCE(m.emp_name, 'Top Exec') AS manager_name,
  e.salary
FROM employees e
-- TODO: LEFT JOIN employees m ON e.manager_id = m.emp_id
ORDER BY e.emp_id ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT e.emp_name, COALESCE(m.emp_name, 'Top Exec') AS manager_name, e.salary FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id ORDER BY e.emp_id ASC`,
    },
    hints: [
      'Join `employees e` to `employees m` with `LEFT JOIN employees m ON e.manager_id = m.emp_id`.',
      'Keep `COALESCE(m.emp_name, \'Top Exec\') AS manager_name` so `manager_id IS NULL` rows appear cleanly.',
      'Order by `e.emp_id ASC`.',
    ],
    approaches: {
      naive: {
        title: 'INNER Self-Join Drops CEOs',
        summary: 'Drops top managers whose `manager_id` is `NULL`.',
        code: `SELECT e.emp_name, m.emp_name FROM employees e INNER JOIN employees m ON e.manager_id = m.emp_id;`,
      },
      optimal: {
        title: 'LEFT Self-Join + COALESCE',
        summary: 'Preserves full org tree including root executives.',
        code: `SELECT e.emp_name, COALESCE(m.emp_name, 'Top Exec') AS manager_name, e.salary FROM employees e LEFT JOIN employees m ON e.manager_id = m.emp_id ORDER BY e.emp_id ASC;`,
      },
    },
    company_tags: ['Amazon', 'TCS Digital', 'Infosys SE', 'Deloitte'],
    interview_followup:
      'How would you query an arbitrary N-level management chain (manager -> director -> VP -> CEO) using a **Recursive CTE (`WITH RECURSIVE`)**?',
  },
  {
    problem_id: 'core-w2-dbms-02',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Core',
    benchmark_source_style: 'Normalization & Indexing',
    topic: 'B/B+Tree vs Hash Indexing & Composite Leftmost Prefix Rule',
    difficulty: 'Easy',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      'B+Tree keeps sorted leaf pointers (`O(log N)` + fast range queries `<`, `BETWEEN`); composite index `(dept_id, salary)` cannot seek queries skipping the leading `dept_id`.',
    real_world_analogy:
      'A composite index `(dept_id, salary)` works like a phonebook sorted first by `(LastName, FirstName)`. Jumping straight to `LastName = "Sharma"` or `("Sharma", FirstName > "R")` is instant, but finding everyone with `FirstName = "Aarav"` forces scanning EVERY page!',
    concept_explanation_md: `### 1. B+Tree vs Hash Index (Why SQL Defaults to B+Tree)
- **Hash Index:** Computes \`hash(key)\` -> \`O(1)\` exact equality (\`=\`), but **CANNOT** handle \`<\`, \`>\`, \`BETWEEN\`, \`ORDER BY\`, or prefix \`LIKE 'ab%'\`.
- **B+Tree Index:** Stores *all data pointers in sorted leaf nodes linked sequentially*, keeping internal nodes compact (high fanout -> tree height usually 3–4 for millions of rows!). Supports exact seeks AND fast range scans.

### 2. Leftmost Prefix Rule on Composite Index \`(A, B)\`
- Can use index: \`WHERE A = 10\`, \`WHERE A = 10 AND B > 50\`, \`WHERE A = 10 ORDER BY B\`.
- **Bypasses B+Tree seek:** \`WHERE B > 50\` alone because \`B\` is only sorted *within* equal \`A\` buckets!`,
    concept_diagram: `B+Tree Leaves sorted by (dept_id, salary):
[10, 40k] -> [10, 75k] -> [10, 90k] -> [20, 35k] -> [20, 80k]
Notice: all 40k..90k salaries are NOT globally sorted across depts!`,
    key_terms: [
      {
        term: 'B+Tree vs B-Tree',
        definition: 'In B+Tree, data records/pointers live ONLY in linked leaf pages (internal nodes store only routing keys), increasing branching factor and speeding sequential range scans.',
      },
      {
        term: 'Selectivity / Cardinality',
        definition: 'High-cardinality columns (`email`, `order_id`) prune 99.9% of rows and make far stronger leading index keys than low-cardinality booleans (`is_active`).',
      },
    ],
    worked_example_md: `Given \`CREATE INDEX idx_dept_sal ON employees(dept_id, salary)\`:
- \`WHERE dept_id = 10\` -> uses leftmost key \`dept_id\` (fast!).
- \`WHERE dept_id = 10 AND salary > 80000\` -> seeks \`(10, 80000)\` directly!
- \`WHERE salary > 80000\` -> **falls back to sequential full scan** because salaries like \`85k\` are scattered under \`dept=10\`, \`dept=20\`, \`dept=30\`!`,
    common_mistakes: [
      'Creating indexes on EVERY column blindly—every extra index slows down `INSERT`, `UPDATE`, and `DELETE` because the database must rebalance those B+Trees on every write.',
    ],
    lmn_summary_md:
      '- B+Tree = sorted linked leaves (great for ranges & `ORDER BY`); Hash = `O(1)` equality only.\n- Queries filtering solely on trailing column (`salary`) bypass `(dept_id, salary)`.',
    schema_seed_id: null,
    prompt_text:
      'Table `employees` has a composite B+Tree index `idx_dept_sal ON employees(dept_id, salary)`. Which query CANNOT efficiently use this index via leftmost prefix seek?',
    starter_payload: {
      options: [
        'WHERE dept_id = 10',
        'WHERE dept_id = 10 AND salary > 80000',
        'WHERE salary > 80000',
        'WHERE dept_id = 10 ORDER BY salary DESC',
      ],
    },
    validation_payload: {
      scenarioCorrectIndex: 2,
      scenarioExplanations: [
        'Uses leftmost prefix (`dept_id`) cleanly.',
        'Uses both leading and trailing columns.',
        'Correct: Skipping leading column `dept_id` prevents B+Tree index range seek on `salary`.',
        'Uses `dept_id` seek and reads `salary` pre-sorted!',
      ],
    },
    hints: [
      'Think of a phonebook sorted by `(LastName, FirstName)`.',
      'Can you quickly jump to everyone whose FirstName is "Aarav" without knowing LastName?',
      'Filtering solely on `salary` skips the leading column `dept_id`.',
    ],
    approaches: {
      naive: {
        title: 'Single Trailing Predicate',
        summary: 'Forces full B+Tree leaf scan.',
        code: `SELECT * FROM employees WHERE salary > 80000;`,
      },
      optimal: {
        title: 'Add Dedicated Index or Lead with dept_id',
        summary: 'Include leading key or create `idx_salary(salary)`.',
        code: `CREATE INDEX idx_salary ON employees(salary);`,
      },
    },
    company_tags: ['TCS Digital', 'Accenture', 'Cognizant'],
    interview_followup:
      'Why do high-cardinality columns generally make better index candidates than boolean flags?',
  },
  {
    problem_id: 'core-w2-dbms-01',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'ACID & Isolation Scenario',
    topic: 'Concurrency Anomalies (Dirty, Non-Repeatable, Phantom Reads) & Isolation Levels',
    difficulty: 'Moderate',
    sandbox_type: 'scenario_drill',
    supported_dialects: ['postgresql'],
    show_side_by_side_diff: false,
    interview_hook:
      'Uncommitted write = Dirty Read; committed UPDATE changing an existing row mid-TX = Non-Repeatable Read; newly INSERTed row matching your WHERE range = Phantom Read.',
    real_world_analogy:
      'Counting students in a room twice during one audit: if someone walks in after your first count and commits a seat, your second count magically increases by 1—that new ghost student is a **Phantom Read**!',
    concept_explanation_md: `Databases trade concurrency throughput against strict serial correctness via **4 ANSI Isolation Levels**:

1. **Dirty Read:** T1 reads data modified by T2 that T2 hasn’t committed yet (if T2 rolls back, T1 acted on phantom money!).
2. **Non-Repeatable Read:** T1 reads \`row X\` twice; between reads, T2 *commits an \`UPDATE\` or \`DELETE\`* on \`row X\`, so T1 sees two values for the same row.
3. **Phantom Read:** T1 runs a *range/aggregate query* (\`WHERE status='PAID'\`) twice; between reads, T2 *commits an \`INSERT\`* matching that \`WHERE\` clause, making a new row appear out of thin air.

### Isolation Ladder (Lowest -> Highest)
- \`READ UNCOMMITTED\` -> allows all 3.
- \`READ COMMITTED\` (PostgreSQL default) -> blocks Dirty Reads, still allows Non-Repeatable & Phantom Reads.
- \`REPEATABLE READ\` -> MVCC snapshot blocks Dirty + Non-Repeatable (and Phantom in PostgreSQL; MySQL InnoDB uses Gap Locks!).
- \`SERIALIZABLE\` -> blocks all anomalies completely.`,
    concept_diagram: `T1: SELECT COUNT(*) WHERE status='PAID'  ---> returns 4
T2: INSERT INTO orders (status='PAID'); COMMIT;
T1: SELECT COUNT(*) WHERE status='PAID'  ---> returns 5! (Phantom row appeared!)`,
    key_terms: [
      {
        term: 'MVCC (Multi-Version Concurrency Control)',
        definition: 'Readers never block writers and writers never block readers—each transaction sees a consistent timestamped row snapshot.',
      },
      {
        term: 'Gap Lock (InnoDB)',
        definition: 'Locks gaps *between* B+Tree index keys so concurrent INSERTs cannot sneak phantom rows into a scanned range.',
      },
    ],
    worked_example_md: `Notice the distinction carefully:
- T2 did \`INSERT\` + \`COMMIT\` (so it is NOT uncommitted dirty data -> rule out Dirty Read).
- T1 ran \`COUNT(*) WHERE status = 'PAID'\` twice and a brand-new row matched the predicate -> **Phantom Read**!`,
    common_mistakes: [
      'Confusing Non-Repeatable Read (existing row UPDATEd) with Phantom Read (new row INSERTed into a range predicate).',
    ],
    lmn_summary_md:
      '- Read Committed prevents Dirty Reads; Repeatable Read + MVCC/Gap Locks prevent Non-Repeatable & Phantom Reads.',
    schema_seed_id: null,
    prompt_text:
      'Transaction T1 queries `SELECT COUNT(*) FROM orders WHERE status = \'PAID\'` twice. Between the two reads, T2 inserts a new committed `PAID` order, causing T1\'s second count to increase. Which concurrency anomaly occurred?',
    starter_payload: {
      options: ['Dirty Read', 'Phantom Read', 'Lost Update', 'Deadlock Cascade'],
    },
    validation_payload: {
      scenarioCorrectIndex: 1,
      scenarioExplanations: [
        'Incorrect: Dirty Read reads uncommitted changes from another transaction.',
        'Correct: Newly inserted/deleted rows altering a range/predicate query inside the same TX are Phantom Reads.',
        'Incorrect: Lost Update overwrites a concurrent write without seeing it.',
        'Incorrect: No circular lock wait occurred.',
      ],
    },
    hints: [
      'Notice T2 committed the change, so it is NOT uncommitted dirty data.',
      "Did T2 update an existing row or INSERT a new row matching T1's predicate?",
      'A new row appearing inside a repeated range predicate is a Phantom Read.',
    ],
    approaches: {
      naive: {
        title: 'Read Committed Snapshot',
        summary: 'Each statement gets a fresh snapshot, exposing phantom rows.',
        code: `SET TRANSACTION ISOLATION LEVEL READ COMMITTED;`,
      },
      optimal: {
        title: 'Serializable / Range Predicate Lock',
        summary: 'Repeatable Read (MVCC) or Serializable protects query ranges.',
        code: `SET TRANSACTION ISOLATION LEVEL SERIALIZABLE;`,
      },
    },
    company_tags: ['Amazon', 'Deloitte', 'Infosys DSE'],
    interview_followup: 'How do B+Tree gap locks prevent phantom reads in MySQL InnoDB?',
  },
  {
    problem_id: 'core-w4-sql-04',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'LeetCode SQL-50 Hard',
    topic: 'Department Top-2 Distinct Salaries (CTE + DENSE_RANK)',
    difficulty: 'Difficult',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      '"Top N per group keeping duplicate salary ties" -> `WITH` CTE + `DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC)`.',
    real_world_analogy:
      'In Olympics medals: if two sprinters tie for Gold (`90k`), `RANK()` awards `1, 1, 3` (skipping Silver!), while `DENSE_RANK()` awards `1, 1, 2` so the 2nd highest *distinct* salary still gets Rank 2!',
    concept_explanation_md: `Because SQL calculates Window Functions during the \`SELECT\` phase (AFTER \`WHERE\`), you **cannot write \`WHERE DENSE_RANK() ... <= 2\`** in the same query block!

1. Wrap the ranked join inside a readable **Common Table Expression (\`WITH ranked AS (...)\`)**.
2. Choose between the 3 ranking window functions on tied values \`[90k, 85k, 85k, 70k]\`:
   - \`ROW_NUMBER()\`: \`1, 2, 3, 4\` (drops Joe or Randy arbitrarily!)
   - \`RANK()\`: \`1, 2, 2, 4\` (skips rank 3)
   - **\`DENSE_RANK()\`**: \`1, 2, 2, 3\` (**keeps all ties cleanly**, standard for Top-K distinct salaries!)
3. Filter \`WHERE rnk <= 2\` in the outer \`SELECT\`.`,
    concept_diagram: `Engineering: Max(90k)->rnk 1 | Joe(85k)->rnk 2 | Randy(85k)->rnk 2 | Will(70k)->rnk 3
Outer WHERE rnk <= 2 ===> Keeps Max, Joe, AND Randy cleanly!`,
    key_terms: [
      {
        term: 'Common Table Expression (CTE)',
        definition: 'Named temporary result set defined with `WITH name AS (...)` making multi-step SQL readable and allowing outer `WHERE` filters over window columns.',
      },
      {
        term: 'DENSE_RANK() vs ROW_NUMBER()',
        definition: '`DENSE_RANK()` assigns identical ranks to ties without gaps; `ROW_NUMBER()` forces strictly unique consecutive integers.',
      },
    ],
    worked_example_md: `In \`schema_hr_payroll_v1\` Engineering: \`Max (90000)\` gets \`rnk = 1\`; both \`Joe (85000)\` and \`Randy (85000)\` receive \`rnk = 2\`; \`Will (70000)\` gets \`rnk = 3\`. Filtering \`WHERE rnk <= 2\` returns \`Max, Joe, Randy\`.`,
    common_mistakes: [
      'Using `ROW_NUMBER()` instead of `DENSE_RANK()`, which drops one employee whenever two earners tie at the 2nd highest salary.',
      'Filtering window aliases directly inside the same query block’s `WHERE` instead of using a CTE.',
    ],
    lmn_summary_md:
      '- Never use `ROW_NUMBER()` when salary ties must both stay.\n- Return `dept_name, emp_name, salary` ordered by `dept_name ASC, salary DESC, emp_name ASC`.',
    schema_seed_id: 'schema_hr_payroll_v1',
    prompt_text:
      'Find every employee earning one of the Top 2 distinct salaries in their department (including ties). Return `dept_name`, `emp_name`, `salary`, sorted by `dept_name ASC, salary DESC, emp_name ASC`.',
    starter_payload: {
      sql: `WITH ranked AS (
  SELECT
    d.dept_name,
    e.emp_name,
    e.salary,
    -- TODO: compute DENSE_RANK() partitioned by dept_name ordered by salary DESC AS rnk
    1 AS rnk
  FROM employees e
  INNER JOIN departments d ON e.dept_id = d.dept_id
)
SELECT dept_name, emp_name, salary
FROM ranked
WHERE rnk <= 2
ORDER BY dept_name ASC, salary DESC, emp_name ASC;`,
    },
    validation_payload: {
      referenceSql: `WITH ranked AS (SELECT d.dept_name, e.emp_name, e.salary, DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS rnk FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id) SELECT dept_name, emp_name, salary FROM ranked WHERE rnk <= 2 ORDER BY dept_name ASC, salary DESC, emp_name ASC`,
    },
    hints: [
      'Join `employees e` and `departments d` on `dept_id`.',
      'Compute `DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS rnk` inside a CTE.',
      'Select `dept_name, emp_name, salary` in the outer query where `rnk <= 2`.',
    ],
    approaches: {
      naive: {
        title: 'Correlated Subquery O(N^2)',
        summary: 'Counts distinct higher salaries per row via nested subquery.',
        code: `SELECT ... WHERE 2 > (SELECT COUNT(DISTINCT e2.salary) FROM employees e2 WHERE e2.salary > e1.salary AND e2.dept_id = e1.dept_id);`,
      },
      optimal: {
        title: 'CTE + DENSE_RANK() Window',
        summary: 'Single partition sort pass handles duplicate salary ties cleanly.',
        code: `WITH ranked AS (SELECT d.dept_name, e.emp_name, e.salary, DENSE_RANK() OVER (PARTITION BY d.dept_name ORDER BY e.salary DESC) AS rnk FROM employees e INNER JOIN departments d ON e.dept_id = d.dept_id) SELECT dept_name, emp_name, salary FROM ranked WHERE rnk <= 2 ORDER BY dept_name ASC, salary DESC, emp_name ASC;`,
      },
    },
    company_tags: ['Amazon', 'Infosys SP', 'TCS Prime'],
    interview_followup:
      'How do ROW_NUMBER(), RANK(), and DENSE_RANK() differ when two engineers share ₹85,000?',
  },
  {
    problem_id: 'core-dbms-adv-02',
    week_number: 2,
    domain: 'DBMS',
    pillar_id: 'dbms',
    progression_level: 'Interview / Advanced',
    benchmark_source_style: 'Multi-Table SQL Aggregation Lab',
    topic: 'Multi-Table Branch Credit Volume (3-Table JOIN + GROUP BY)',
    difficulty: 'Moderate',
    sandbox_type: 'multi_engine_sql',
    supported_dialects: ['sqlite', 'postgresql', 'mysql'],
    show_side_by_side_diff: true,
    interview_hook:
      'Chain normalized joins (`branches -> accounts -> transactions`), filter `tx_type = \'CREDIT\'` in `WHERE` BEFORE grouping, and aggregate `SUM(t.amount)` per branch `city`.',
    real_world_analogy:
      'When data is cleanly normalized to 3NF across `branches`, `accounts`, and `transactions`, reporting queries reassemble the star links via indexed Foreign Keys (`branch_id`, `account_id`) before summarizing totals.',
    concept_explanation_md: `Normalized 3NF schemas separate Entities cleanly—so real interview queries routinely chain **3+ tables**:
1. Connect \`branches b\` -> \`accounts a\` (\`b.branch_id = a.branch_id\`) -> \`transactions t\` (\`a.account_id = t.account_id\`).
2. Filter \`WHERE t.tx_type = 'CREDIT'\` *before* grouping so \`DEBIT\` rows never enter \`SUM(t.amount)\`.
3. Group by \`b.city\` and sort deterministically by \`total_credits DESC, b.city ASC\`.`,
    concept_diagram: `branches b ==(branch_id)==> accounts a ==(account_id)==> transactions t
   --> WHERE t.tx_type = 'CREDIT' --> GROUP BY b.city --> SUM(t.amount) AS total_credits`,
    key_terms: [
      {
        term: '3-Table FK Join Chain',
        definition: 'Joining parent -> child -> grandchild tables along foreign-key indexes (`branches -> accounts -> transactions`).',
      },
    ],
    worked_example_md: `In \`schema_banking_v1\`:
- Branch 2 (Bengaluru) -> Pooja (203) -> tx 3 CREDIT \`22000\`.
- Branch 1 (Mumbai) -> Ananya (201) -> tx 1 CREDIT \`15000\` (tx 2 DEBIT \`3000\` excluded by \`WHERE\`).
Result: \`(Bengaluru, 22000), (Mumbai, 15000)\`.`,
    common_mistakes: [
      'Forgetting `WHERE t.tx_type = \'CREDIT\'`, accidentally adding `DEBIT` amounts into `total_credits`!',
      'Using `SUM(a.balance)` across joined transaction rows—that double-counts an account’s balance if an account has 5 transactions!',
    ],
    lmn_summary_md:
      '- Join `branches b -> accounts a -> transactions t`.\n- Filter `WHERE t.tx_type = \'CREDIT\'`, `GROUP BY b.city`, order by `total_credits DESC, b.city ASC`.',
    schema_seed_id: 'schema_banking_v1',
    prompt_text:
      'Compute total `CREDIT` transaction volume per branch city across `branches`, `accounts`, and `transactions`. Return `city` and `SUM(t.amount) AS total_credits`, ordered by `total_credits DESC, b.city ASC`.',
    starter_payload: {
      sql: `SELECT b.city, SUM(t.amount) AS total_credits
FROM branches b
INNER JOIN accounts a ON b.branch_id = a.branch_id
-- TODO: join transactions t, filter CREDIT rows, group by b.city
ORDER BY total_credits DESC, b.city ASC;`,
    },
    validation_payload: {
      referenceSql: `SELECT b.city, SUM(t.amount) AS total_credits FROM branches b INNER JOIN accounts a ON b.branch_id = a.branch_id INNER JOIN transactions t ON a.account_id = t.account_id WHERE t.tx_type = 'CREDIT' GROUP BY b.city ORDER BY total_credits DESC, b.city ASC`,
    },
    hints: [
      'Add `INNER JOIN transactions t ON a.account_id = t.account_id`.',
      'Filter `WHERE t.tx_type = \'CREDIT\'` before grouping.',
      'Finish with `GROUP BY b.city` before `ORDER BY total_credits DESC, b.city ASC`.',
    ],
    approaches: {
      naive: {
        title: 'Aggregate Unfiltered Transactions',
        summary: 'Mixes DEBITs with CREDITs into `SUM(t.amount)`.',
        code: `SELECT b.city, SUM(t.amount) FROM branches b JOIN accounts a ... GROUP BY b.city;`,
      },
      optimal: {
        title: '3-Table FK Join + Pre-Group CREDIT Filter',
        summary: 'Prunes DEBIT rows early before grouping per city.',
        code: `SELECT b.city, SUM(t.amount) AS total_credits FROM branches b INNER JOIN accounts a ON b.branch_id = a.branch_id INNER JOIN transactions t ON a.account_id = t.account_id WHERE t.tx_type = 'CREDIT' GROUP BY b.city ORDER BY total_credits DESC, b.city ASC;`,
      },
    },
    company_tags: ['Deloitte', 'Cognizant', 'TCS Prime', 'Amazon'],
    interview_followup:
      'What changes if a branch has ZERO credit transactions and the interviewer asks you to STILL list that city with `total_credits = 0`?',
  },
];
