export const libraryRoutes = [
  [/^\/api\/auth\/(?:login|register)$/, ['POST']],
  [/^\/api\/auth\/me$/, ['GET']],
  [/^\/api\/books$/, ['GET', 'POST']],
  [/^\/api\/books\/categories$/, ['GET']],
  [/^\/api\/books\/\d+$/, ['GET', 'PUT']],
  [/^\/api\/loans\/books$/, ['GET', 'POST']],
  [/^\/api\/loans\/books\/\d+\/return$/, ['PATCH']],
  [/^\/api\/users$/, ['GET']],
  [/^\/api\/users\/\d+\/(?:role|status)$/, ['PATCH']],
]

export const apiProxyPattern = '^(?:' + libraryRoutes.map(([pattern]) => pattern.source.slice(1, -1)).join('|') + ')(?:\\?|$)'
