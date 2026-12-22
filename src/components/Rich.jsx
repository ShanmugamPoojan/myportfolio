import { Fragment } from 'react'

// Text from the JSON: *stars* mark the coloured part and \n starts a new line.
export default function Rich({ text = '' }) {
  return text.split('\n').map((line, i) => (
    <Fragment key={i}>
      {i > 0 && <br />}
      {line.split(/(\*[^*]+\*)/).map((part, j) => (/^\*[^*]+\*$/.test(part) ? <em key={j}>{part.slice(1, -1)}</em> : part))}
    </Fragment>
  ))
}
