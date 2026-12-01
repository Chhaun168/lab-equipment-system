# Milestones - Lab Equipment Lending System

## M1 Frontend Prototype

### What state lives in the store and what stays inside a component? Why?
Global data that needs to be shared across multiple views—such as the equipment catalog list, loading/error flags, and submitted loan requests—lives in Pinia stores (`equipmentStore` and `loanStore`). This ensures data consistency across the application. Local UI state that only affects a single component—such as form input values (`form`), local submission flags (`submitted`), and validation states—stays inside the component because other parts of the application do not need access to it.

## M2: Backend API

### Why did you choose this relation (1-N or N-N) between two of your entities?
I chose a one-to-many (1-N) relationship between `Equipment` and `Loan` (and another 1-N relationship between `User` and `Loan`) because a single piece of equipment can be borrowed across multiple separate loan records over time, and a single user can submit multiple loan requests. Modeling `Loan` as the join/child entity with `equipmentId` and `userId` foreign keys also lets each loan store its own specific dates, borrowed quantity, reason, and approval status.