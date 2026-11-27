import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { type Profile } from '../../api/types'
import { InfoRow, ProfileInfoCard } from './ProfileInfoCard'

const minh: Profile = {
  id: 1,
  nickname: 'Minh',
  email: 'minh@example.com',
  preferredLang: 'vi',
  isAdmin: false,
  ageGroup: 'secondary',
  tourDoneAt: null,
  createdAt: '2026-11-21T08:00:00.000Z',
}

const row = (editing: boolean, status: string | null = null) =>
  renderToStaticMarkup(
    <InfoRow
      id="nickname"
      label="Nickname"
      value="Minh"
      actionLabel="Edit"
      actionAriaLabel="Edit Nickname"
      editing={editing}
      status={status}
      onEdit={() => {}}
    >
      <form>
        <input name="nickname" defaultValue="Minh" />
      </form>
    </InfoRow>,
  )

describe('InfoRow', () => {
  it('shows the label, the value and the action button in view mode', () => {
    const html = row(false)
    expect(html).toContain('id="profile-row-nickname"')
    expect(html).toContain('aria-labelledby="profile-row-nickname"')
    expect(html).toContain('<span class="profile-info__value">Minh</span>')
    expect(html).toContain('aria-label="Edit Nickname"')
    expect(html).not.toContain('<form>')
    expect(html).not.toContain('is-editing')
  })

  it('shows the form instead of the value and button in edit mode', () => {
    const html = row(true)
    expect(html).toContain('is-editing')
    expect(html).toContain('<form><input name="nickname" value="Minh"/></form>')
    expect(html).not.toContain('profile-info__value')
    expect(html).not.toContain('aria-label="Edit Nickname"')
  })

  it('keeps an empty status region, then shows the saved message in it', () => {
    expect(row(false)).toContain('<p class="profile-info__status" role="status"></p>')
    expect(row(false, 'Saved')).toMatch(/role="status"><span aria-hidden="true">✓ <\/span>Saved<\/p>/)
  })
})

describe('ProfileInfoCard', () => {
  it('lists the five fields, masks the password and says the info is private', () => {
    const html = renderToStaticMarkup(<ProfileInfoCard profile={minh} onChange={() => {}} onSignedOut={() => {}} />)
    expect(html).toContain('Only you can see this.')
    expect(html).toContain('minh@example.com')
    expect(html).toContain('••••••••')
    expect(html).toContain('<span lang="vi">Tiếng Việt</span>')
    expect(html).not.toContain('<form')
    expect(html.match(/class="btn btn--ghost btn--small profile-info__action"/g)).toHaveLength(5)
  })

  it('shows the age range between the nickname and the email, or Not set', () => {
    const html = renderToStaticMarkup(<ProfileInfoCard profile={minh} onChange={() => {}} onSignedOut={() => {}} />)
    expect(html).toContain('<span class="profile-info__value">Secondary (11–15)</span>')
    const order = ['profile-row-nickname', 'profile-row-ageGroup', 'profile-row-email'].map((id) => html.indexOf(`id="${id}"`))
    expect(order).toEqual([...order].sort((a, b) => a - b))
    const unset = renderToStaticMarkup(
      <ProfileInfoCard profile={{ ...minh, ageGroup: null }} onChange={() => {}} onSignedOut={() => {}} />,
    )
    expect(unset).toContain('<span class="profile-info__value">Not set</span>')
  })
})
