# Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    User ||--o{ Loan : borrows
    Equipment ||--o{ Loan : lent_in

    User {
        int id PK
        string name
        string email UK
        string role
        datetime createdAt
    }

    Equipment {
        int id PK
        string name
        string category
        string description
        int totalQuantity
        int availableQuantity
        datetime createdAt
    }

    Loan {
        int id PK
        int userId FK
        int equipmentId FK
        int quantity
        datetime startDate
        datetime endDate
        string reason
        string status
        datetime createdAt
    }
```