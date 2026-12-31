import { request } from '@octokit/request'
import * as openpgp from 'openpgp'

/** Whether the user added this public key to their GitHub account. The list is public, so it needs no extra scope. */
export async function isKeyOnGithub(token: string, publicKey: string): Promise<boolean> {
  const key = await openpgp.readKey({ armoredKey: publicKey })
  const keyId = key.getKeyID().toHex().toUpperCase()
  const api = request.defaults({ headers: { authorization: `token ${token}` } })
  const { data: user } = await api('GET /user')
  const { data } = await api('GET /users/{username}/gpg_keys', {
    username: user.login,
    per_page: 100
  })
  return data.some(added => added.key_id === keyId)
}
