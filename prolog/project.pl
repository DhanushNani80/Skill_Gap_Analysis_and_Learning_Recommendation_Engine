% project.pl - Expert System Rules for Skill Gap Analysis

% Minimum score threshold (out of 15, passing is 12 for 80%)
threshold(12).

% Identify weak skills
weak_skill(Skill) :- 
    score(Skill, Score), 
    threshold(T), 
    Score < T.

% Identify strong skills
good_skill(Skill) :- 
    score(Skill, Score), 
    threshold(T), 
    Score >= T.

% Check if there are any frontend skills evaluated
has_frontend_skills :- frontend_skill(X), score(X, _), !.

% Check if there are any backend skills evaluated
has_backend_skills :- backend_skill(X), score(X, _), !.

% Frontend readiness: 
% User is frontend ready if they have frontend skills and NONE of them are weak.
frontend_ready :- 
    has_frontend_skills,
    \+ (frontend_skill(Skill), weak_skill(Skill)).

% Backend readiness:
% User is backend ready if they have backend skills and NONE of them are weak.
backend_ready :- 
    has_backend_skills,
    \+ (backend_skill(Skill), weak_skill(Skill)).

% Full stack readiness:
full_stack_ready :- 
    frontend_ready, 
    backend_ready.
